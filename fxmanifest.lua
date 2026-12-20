fx_version 'cerulean'
game 'gta5'

name 'drs_vehicle_plates'
author 'DrSnyder'
description 'Thirteen redesigned vehicle license plates for FiveM'
version '1.0.0'

client_scripts {
    'config.lua',
    'locales/en.lua',
    'locales/cs.lua',
    'locales/de.lua',
    'locales/es.lua',
    'locales/fr.lua',
    'locales/nl.lua',
    'locales/pt-br.lua',
    'locales/ru.lua',
    'locales/tr.lua',
    'client.lua',
}

ui_page 'html/index.html'

files {
    'textures/*.png',
    'html/index.html',
    'html/drs-ui.css',
    'html/plates.css',
    'html/plates.js',
}
