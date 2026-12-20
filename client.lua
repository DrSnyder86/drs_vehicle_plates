local RESOURCE_NAME = GetCurrentResourceName()
local SAFE_RESOURCE_NAME = RESOURCE_NAME:gsub('[^%w_]', '_')
local RUNTIME_DICTIONARY = ('%s_%d'):format(SAFE_RESOURCE_NAME:sub(1, 24), GetGameTimer())

local runtimeTxd = nil
local activeTargets = {}
local loadedStyles = {}

-- Resolve one language for both the game and NUI. Send a complete dictionary
-- so a missing translation never leaves a blank control in the browser.
local locale = tostring(Config.Locale or 'en'):lower():gsub('_', '-')
if not PlateLocales[locale] then locale = locale:match('^[^-]+') end
if not PlateLocales[locale] then locale = 'en' end
local text = {}
for key, english in pairs(PlateLocales.en) do
    text[key] = PlateLocales[locale][key] or english
end

-- Keep place names and any custom labels in config.lua as written.
local names = {}
for _, key in ipairs({ 'rally', 'sunset', 'exempt', 'exemptShort', 'municipal', 'municipalShort' }) do
    names[PlateLocales.en[key]] = text[key]
end
for _, plate in ipairs(Config.Plates) do
    plate.label = names[plate.label] or plate.label
    plate.shortLabel = names[plate.shortLabel] or plate.shortLabel
end

-- GTA groups the three white plates together in its shop text keys.
-- Vehicle natives and Config.Plates use a different order for styles 1-4.
local shopLabelSuffix = { [1] = 4, [2] = 3, [3] = 1, [4] = 2 }

exports('GetPlateLabel', function(index)
    if not loadedStyles[index] then return nil end
    return Config.Plates[index + 1].label
end)

local function log(message)
    print(('[%s] %s'):format(RESOURCE_NAME, message))
end

local function debugLog(message)
    if Config.Debug then
        log(message)
    end
end

local function removeReplacement(textureName)
    RemoveReplaceTexture(Config.TargetDictionary, textureName)
end

local function clearReplacements()
    for textureName in pairs(activeTargets) do
        removeReplacement(textureName)
    end
    activeTargets = {}
    loadedStyles = {}
end

local function loadRuntimeTexture(textureName, fileName)
    local handle = CreateRuntimeTextureFromImage(runtimeTxd, textureName, fileName)

    if not handle or handle == 0 then
        log(text.loadFailed:format(textureName, fileName))
        return nil
    end

    local width = GetRuntimeTextureWidth(handle)
    local height = GetRuntimeTextureHeight(handle)
    if width ~= Config.ExpectedWidth or height ~= Config.ExpectedHeight then
        log(text.dimensions:format(fileName, width, height, Config.ExpectedWidth, Config.ExpectedHeight))
    end

    debugLog(text.loaded:format(textureName, width, height))
    return handle
end

local function applyReplacement(sourceName, replacementName)
    -- Several styles share the same normal map. Register it only once.
    if activeTargets[sourceName] then
        return
    end

    -- Remove an old mapping first so resource restarts do not retain a stale
    -- replacement. Texture mappings are global, so run only one plate pack.
    removeReplacement(sourceName)
    AddReplaceTexture(Config.TargetDictionary, sourceName, RUNTIME_DICTIONARY, replacementName)
    activeTargets[sourceName] = true
end

local function applyReplacements()
    clearReplacements()

    runtimeTxd = CreateRuntimeTxd(RUNTIME_DICTIONARY)
    if not runtimeTxd or runtimeTxd == 0 then
        log(text.dictionaryFailed)
        return
    end

    local build = GetGameBuildNumber()
    local eligible, loaded = 0, 0
    local normalReady = false

    if Config.ReplaceNormals then
        normalReady = loadRuntimeTexture(Config.NormalTexture.texture, Config.NormalTexture.file) ~= nil
    end

    for index, plate in ipairs(Config.Plates) do
        if not plate.minBuild or build >= plate.minBuild then
            eligible = eligible + 1
            local texture = plate.texture or plate.source
            local file = plate.file or ('textures/%s.png'):format(texture)
            if loadRuntimeTexture(texture, file) then
                applyReplacement(plate.source, texture)
                local style = index - 1
                loadedStyles[style] = true
                loaded = loaded + 1

                -- FiveM removes resource-owned text entries on stop. Leave the
                -- shared North Yankton location key (PROL) alone.
                if Config.ReplacePlateLabels then
                    AddTextEntry('CMOD_PLA_' .. (shopLabelSuffix[style] or style), plate.label)
                end

                if normalReady and plate.normal then
                    applyReplacement(plate.normal, Config.NormalTexture.texture)
                end
            end
        end
    end

    if eligible < #Config.Plates then
        log(text.build:format(build))
    end
    if loaded == eligible then
        log(text.ready:format(loaded))
    else
        log(text.partial:format(loaded, eligible))
    end
end

CreateThread(function()
    -- Yield once so all manifest files are registered before loading images.
    Wait(0)
    applyReplacements()
end)

-- A preview belongs to the vehicle that opened the menu. Never use the
-- driver's next vehicle, or overwrite a newer style set by another script.
local menu
local sessionId = 0

local function sameVehicle(state)
    return DoesEntityExist(state.vehicle)
        and GetEntityModel(state.vehicle) == state.model
        and GetVehicleNumberPlateText(state.vehicle) == state.registration
end

local function canPreview(state)
    local ped = PlayerPedId()
    return sameVehicle(state) and not IsEntityDead(ped)
        and GetVehiclePedIsIn(ped, false) == state.vehicle
        and GetPedInVehicleSeat(state.vehicle, -1) == ped
        and GetVehicleNumberPlateTextIndex(state.vehicle) == state.selected
end

local function closeMenu(keepStyle)
    local state = menu
    if not state then return end
    menu = nil

    if state.focused then SetNuiFocus(false, false) end
    SendNUIMessage({ action = 'close', session = state.id })
    if not keepStyle and state.selected ~= state.original and sameVehicle(state)
        and GetVehicleNumberPlateTextIndex(state.vehicle) == state.selected then
        SetVehicleNumberPlateTextIndex(state.vehicle, state.original)
    end
end

local function openMenu()
    if menu then
        closeMenu(false)
        return
    end

    local ped = PlayerPedId()
    local vehicle = GetVehiclePedIsIn(ped, false)
    if vehicle == 0 or GetPedInVehicleSeat(vehicle, -1) ~= ped or IsEntityDead(ped) then
        log(text.driver)
        return
    end

    local styles = {}
    for index, plate in ipairs(Config.Plates) do
        if loadedStyles[index - 1] then
            styles[#styles + 1] = {
                index = index - 1, label = plate.label, shortLabel = plate.shortLabel,
                category = plate.category, ink = plate.ink,
                file = plate.file or ('textures/%s.png'):format(plate.texture or plate.source),
            }
        end
    end
    if #styles == 0 then
        log(text.noStyles)
        return
    end

    sessionId = sessionId + 1
    local current = GetVehicleNumberPlateTextIndex(vehicle)
    local state = {
        id = sessionId, vehicle = vehicle, model = GetEntityModel(vehicle),
        registration = GetVehicleNumberPlateText(vehicle), original = current, selected = current,
        focused = false, lastContact = GetGameTimer(),
    }
    menu = state
    SendNUIMessage({
        action = 'open', session = state.id, current = current,
        registration = state.registration, styles = styles,
        locale = locale, strings = text,
    })

    -- Only monitor while open. A missing or crashed page must not lock input.
    CreateThread(function()
        while menu == state do
            Wait(200)
            if menu ~= state then return end
            local timeout = state.focused and 15000 or 4000
            if not canPreview(state) or (state.focused and not IsNuiFocused())
                or GetGameTimer() - state.lastContact > timeout then
                closeMenu(false)
            end
        end
    end)
end

if Config.EnablePlateMenu then
    RegisterCommand(Config.MenuCommand, openMenu, false)

    local function handleMenuAction(action, data)
        if not menu or type(data) ~= 'table' or data.session ~= menu.id then
            return { ok = false, closed = true }
        end
        if action == 'Cancel' then
            closeMenu(false)
            return { ok = true }
        end
        if not canPreview(menu) then
            closeMenu(false)
            return { ok = false, closed = true }
        end

        if action == 'Ready' then
            if not menu.focused then
                menu.focused = true
                menu.lastContact = GetGameTimer()
                SetNuiFocus(true, true)
            end
            return { ok = true }
        end
        if not menu.focused then return { ok = false } end
        if action == 'Ping' then
            menu.lastContact = GetGameTimer()
            return { ok = true }
        end

        local index = data.index
        if type(index) ~= 'number' or not loadedStyles[index] then
            return { ok = false, error = text.unavailable }
        end
        if action == 'Apply' then
            if menu.selected ~= index then
                return { ok = false, error = text.previewFirst }
            end
            closeMenu(true)
            return { ok = true }
        end

        SetVehicleNumberPlateTextIndex(menu.vehicle, index)
        if GetVehicleNumberPlateTextIndex(menu.vehicle) ~= index then
            return { ok = false, error = text.previewFailed }
        end
        menu.selected = index
        return { ok = true }
    end

    for _, action in ipairs({ 'Ready', 'Ping', 'Preview', 'Apply', 'Cancel' }) do
        RegisterNUICallback('plate' .. action, function(data, cb)
            cb(handleMenuAction(action, data))
        end)
    end
end

if Config.EnableTestCommand then
    RegisterCommand('drsplate', function(_, args)
        if menu then
            log(text.closeFirst)
            return
        end
        local ped = PlayerPedId()
        local vehicle = GetVehiclePedIsIn(ped, false)
        if vehicle == 0 or GetPedInVehicleSeat(vehicle, -1) ~= ped then
            log(text.testDriver)
            return
        end

        local current = GetVehicleNumberPlateTextIndex(vehicle)
        local style = tonumber(args[1])
        if #args ~= 1 or not loadedStyles[style] then
            log(text.testCurrent:format(current))
            return
        end

        SetVehicleNumberPlateTextIndex(vehicle, style)
        log(text.testRequested:format(style, current))
    end, false)
end

AddEventHandler('onResourceStop', function(stoppedResource)
    if stoppedResource ~= RESOURCE_NAME then
        return
    end

    closeMenu(false)
    clearReplacements()
    debugLog(text.removed)
end)
