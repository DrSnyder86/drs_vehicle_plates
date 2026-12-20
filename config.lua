Config = {}

-- Menu, shop names and F8 messages. Missing translations use English.
-- en, cs, de, es, fr, nl, pt-br, ru, tr
Config.Locale = 'en'

-- Enable extra F8 console messages while diagnosing an installation.
Config.Debug = false

-- Private test servers only. Enables /drsplate <index> for every driver.
Config.EnableTestCommand = false

-- All drivers can choose any loaded style, including government plates.
-- Use a different name from the /drsplate test command, without a slash.
Config.EnablePlateMenu = true
Config.MenuCommand = 'plates'

-- Rename GTA's plate options in menus that read the game's text labels.
-- Menus with their own names can use the GetPlateLabel client export.
Config.ReplacePlateLabels = true

-- The included normal map has a stamped rim with no screw-hole recesses.
-- Keep this enabled for the hole-free design. Disabling it restores GTA V's
-- original normals, which can reintroduce the appearance of mounting holes.
Config.ReplaceNormals = true

Config.TargetDictionary = 'vehshare'
Config.ExpectedWidth = 256
Config.ExpectedHeight = 128

-- GTA indices start at 0. Keep this list in game order. The menu uses the
-- existing textures and native lettering colors for its registration preview.
Config.Plates = {
    { source = 'plate01', normal = 'plate01_n', label = 'Mount Chiliad', category = 'Classic', ink = '#0F2352' },
    { source = 'plate02', normal = 'plate02_n', label = 'Los Santos', category = 'Classic', ink = '#CF9E00' },
    { source = 'plate03', normal = 'plate03_n', label = 'Rally', category = 'Classic', ink = '#BD7121' },
    { source = 'plate04', normal = 'plate04_n', label = 'Sunset', category = 'Classic', ink = '#0F2352' },
    { source = 'plate05', normal = 'plate05_n', label = 'Government Exempt', shortLabel = 'State Exempt', category = 'Government', ink = '#0F2352' },
    { source = 'yankton_plate', normal = 'yankton_plate_n', label = 'North Yankton', category = 'Classic', ink = '#000000' },
    -- The Chop Shop styles use North Yankton's normal map.
    { source = 'plate_mod_01', normal = 'yankton_plate_n', minBuild = 3095, label = 'Blaine County', category = 'Regional', ink = '#FEFEFE' },
    { source = 'plate_mod_02', normal = 'yankton_plate_n', minBuild = 3095, label = 'Las Venturas', category = 'Regional', ink = '#011866' },
    { source = 'plate_mod_03', normal = 'yankton_plate_n', minBuild = 3095, label = 'Liberty City', category = 'Regional', ink = '#0D147E' },
    { source = 'plate_mod_04', normal = 'yankton_plate_n', minBuild = 3095, label = 'San Fierro', category = 'Regional', ink = '#000000' },
    -- Slots 10 and 12 trade artwork. GTA keeps each slot's lettering color.
    { source = 'plate_mod_05', file = 'textures/plate_mod_07.png', normal = 'yankton_plate_n', minBuild = 3095, label = 'Paleto Bay', category = 'Regional', ink = '#FED40E' },
    { source = 'plate_mod_06', normal = 'yankton_plate_n', minBuild = 3095, label = 'City of Los Santos', shortLabel = 'LS Municipal', category = 'Government', ink = '#F4BB2E' },
    { source = 'plate_mod_07', file = 'textures/plate_mod_05.png', normal = 'yankton_plate_n', minBuild = 3095, label = 'Leonida', category = 'Regional', ink = '#FEFEFE' },
}

Config.NormalTexture = {
    texture = 'plate_normal',
    file = 'textures/plate_normal.png',
}
