import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
css=open('_build/fac.css').read()+open('_build/help.css').read()+open('_build/compare.css').read(); html=open('_build/fac.html').read(); js=open('_build/fac.js').read()+open('_build/help.js').read()+open('_build/compare.js').read()
def rep(old,new):
    global s
    assert s.count(old)==1,(old,s.count(old)); s=s.replace(old,new)
# 1. delete row stays on the current section
rep("function delRow(k,r){data.tables[k].splice(r,1);location.reload()}",
    "function delRow(k,r){data.tables[k].splice(r,1);let tb=document.getElementById(k),cols=[...tb.closest('table').querySelectorAll('thead th')].slice(0,-1).map(x=>x.textContent);renderTable(k,cols);autosave();updateProgress()}")
# 2. hook so preview can read the DOCX content without downloading
rep("let z=zip(files)","if(window.__pvCapture){window.__pvCapture(doc);return}let z=zip(files)")
# 3. version labels
s=s.replace("<span class=\"version\">v4.0</span>","<span class=\"version\">v4.2</span>").replace("<p><b>Version:</b>v4.0</p>","<p><b>Version:</b> v4.2</p>")
rep("</style></head>",css+"\n</style></head>")
i=s.rindex("</body>")
s=s[:i]+html+"<script>"+js+"</script>"+s[i:]
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
