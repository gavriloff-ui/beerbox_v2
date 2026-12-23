// Embed the proof sheet for offline WebGL (file:// textures are origin-restricted).
const fs=require('node:fs')
const png=fs.readFileSync(__dirname+'/zamysel.png')
fs.writeFileSync(__dirname+'/sheet.js',"const brandSheet='data:image/png;base64,"+png.toString('base64')+"'\n")
