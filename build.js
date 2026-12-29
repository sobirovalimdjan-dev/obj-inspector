const fs=require('node:fs')
const html=fs.readFileSync('index.html','utf8')
const code=fs.readFileSync('inspector.js','utf8')
fs.writeFileSync('OBJ-Inspector.html',html.replace('id="core"></script>',()=> 'id="core">'+code+'</script>'))
