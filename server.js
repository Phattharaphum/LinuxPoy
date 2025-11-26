// server.js
const express = require('express');
const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const hljs = require('highlight.js');

const app = express();
const PORT = process.env.PORT || 3000;
const DOC_DIR = path.join(__dirname, 'doc');

// --- 1. MARKED CONFIGURATION ---
const renderer = new marked.Renderer();

renderer.code = (code, language) => {
  const validLanguage = hljs.getLanguage(language) ? language : 'plaintext';
  try {
    const highlighted = hljs.highlight(code, { language: validLanguage }).value;
    return `<pre><code class="hljs language-${validLanguage}">${highlighted}</code></pre>`;
  } catch (error) {
    return `<pre><code class="hljs language-plaintext">${code}</code></pre>`;
  }
};

marked.setOptions({
  renderer: renderer,
  breaks: true,
  gfm: true,
});

// --- 2. HELPER FUNCTIONS ---

function stripMarkdown(markdown) {
  if (!markdown) return '';
  return markdown
    .replace(/(\*\*|__)(.*?)\1/g, '$2')
    .replace(/(\*|_)(.*?)\1/g, '$2')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/#+\s?/g, '')
    .replace(/\n/g, ' ');
}

function getDocIndex() {
  try {
    const files = fs.readdirSync(DOC_DIR);
    const mdFiles = files.filter(f => !f.startsWith('.') && f.toLowerCase().endsWith('.md'));
    
    return mdFiles.map(file => {
      const content = fs.readFileSync(path.join(DOC_DIR, file), 'utf8');
      return {
        file: file,
        name: file.replace('.md', ''),
        contentRaw: stripMarkdown(content) 
      };
    });
  } catch (err) {
    console.error("Error reading doc directory:", err);
    return [];
  }
}

// --- 3. HTML TEMPLATE ---
function renderPage({ title, content, pageType, searchData }) {
  const safeSearchData = JSON.stringify(searchData || []);
  let searchPlaceholder = pageType === 'home' ? 'ค้นหาคำสั่ง หรือ ชื่อไฟล์...' : 'ค้นหาในโพยนี้...';

  // ปุ่ม Navigation เฉพาะหน้า Doc
  let navButtonsHtml = '';
  if (pageType === 'doc') {
    navButtonsHtml = `
      <div class="flex items-center gap-1 border-l border-slate-200 pl-3 ml-2 shrink-0">
        <div id="searchControls" class="hidden items-center gap-1 mr-2 bg-yellow-50 border border-yellow-200 rounded-md px-1 shadow-sm">
           <button id="prevMatchBtn" class="p-1.5 text-yellow-700 hover:bg-yellow-100 rounded disabled:opacity-30">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="15 18 9 12 15 6"></polyline></svg>
           </button>
           <span id="matchCounter" class="text-xs font-mono font-bold text-yellow-800 w-16 text-center">0/0</span>
           <button id="nextMatchBtn" class="p-1.5 text-yellow-700 hover:bg-yellow-100 rounded disabled:opacity-30">
             <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><polyline points="9 18 15 12 9 6"></polyline></svg>
           </button>
        </div>

        <a href="/" class="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition" title="กลับหน้าหลัก">
          <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
        </a>
        <button onclick="window.scrollTo({top: 0, behavior: 'smooth'})" class="p-2 text-slate-500 hover:text-indigo-600 hover:bg-slate-100 rounded-lg transition" title="กลับขึ้นบนสุด">
           <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><line x1="12" y1="19" x2="12" y2="5"></line><polyline points="5 12 12 5 19 12"></polyline></svg>
        </button>
      </div>
    `;
  }

  // Layout Logic
  let mainBodyHtml = '';
  if (pageType === 'doc') {
    mainBodyHtml = `
      <div class="flex flex-col lg:flex-row gap-0 lg:gap-6 items-start justify-center transition-all duration-300">
        
        <div id="contentArea" class="flex-1 w-full bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-10 min-h-[500px] transition-all duration-300">
           ${content}
        </div>
        
        <div id="searchSidebarWrapper" class="hidden lg:block w-0 shrink-0 sticky top-24 transition-all duration-300 opacity-0 pointer-events-none overflow-hidden">
           <div class="bg-white/80 backdrop-blur border border-slate-200 shadow-lg rounded-xl overflow-hidden max-h-[80vh] flex flex-col w-72">
              <div class="bg-indigo-50/80 border-b border-indigo-100 p-3 flex justify-between items-center">
                 <span class="font-bold text-sm text-indigo-900 flex items-center gap-2">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
                    เจอในโพย
                 </span>
                 <span id="sidebarCount" class="text-xs bg-indigo-600 text-white px-2 py-0.5 rounded-full font-bold">0</span>
              </div>
              <div id="sidebarList" class="overflow-y-auto p-0 text-sm max-h-[60vh] custom-scrollbar">
                 </div>
           </div>
        </div>

      </div>
    `;
  } else {
    // หน้า Home
    mainBodyHtml = `
      <div id="contentArea" class="bg-white rounded-xl shadow-sm border border-slate-200 p-6 md:p-10 min-h-[500px]">
        ${content}
      </div>
    `;
  }

  return `<!doctype html>
<html lang="th" class="scroll-smooth">
<head>
  <meta charset="utf-8">
  <title>${title} | LinuxPoy</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;600;700&family=Niramit:wght@300;400;500;700&display=swap" rel="stylesheet">
  <script src="https://cdn.tailwindcss.com?plugins=typography"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/highlight.js/11.9.0/styles/github-dark-dimmed.min.css">
  <script>
    tailwind.config = {
      theme: { extend: { fontFamily: { sans: ['Inter', 'Niramit', 'sans-serif'] } } }
    }
  </script>
  <style>
    ::-webkit-scrollbar { width: 6px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #cbd5e1; border-radius: 3px; }
    ::-webkit-scrollbar-thumb:hover { background: #94a3b8; }
    
    .custom-scrollbar::-webkit-scrollbar { width: 4px; }
    .custom-scrollbar::-webkit-scrollbar-thumb { background: #e2e8f0; }
    
    pre { border-radius: 0.5rem !important; }
    
    mark.highlight { background-color: #fef08a; color: #854d0e; padding: 0 1px; border-radius: 2px; cursor: pointer; }
    mark.highlight.active { background-color: #f97316; color: white; outline: 3px solid #fdba74aa; }
    
    .search-match-item { cursor: pointer; border-left: 3px solid transparent; transition: all 0.2s; }
    .search-match-item:hover { background-color: #f8fafc; border-left-color: #cbd5e1; }
    .search-match-item.active { background-color: #eff6ff; border-left-color: #6366f1; }
  </style>
</head>
<body class="bg-slate-50 text-slate-800 min-h-screen flex flex-col">

  <header class="sticky top-0 z-50 w-full backdrop-blur-lg bg-white/90 border-b border-slate-200 shadow-sm">
    <div class="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between gap-4">
      <a href="/" class="flex items-center gap-2 font-bold text-xl text-indigo-600 hover:text-indigo-700 transition shrink-0">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"></path><line x1="4" y1="22" x2="4" y2="15"></line></svg>
        <span class="hidden sm:inline">LinuxPoy</span>
      </a>

      <div class="relative flex-1 max-w-lg group">
        <div class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg class="h-5 w-5 text-slate-400" viewBox="0 0 20 20" fill="currentColor"><path fill-rule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clip-rule="evenodd" /></svg>
        </div>
        <input type="text" id="searchInput" placeholder="${searchPlaceholder}" class="block w-full pl-10 pr-3 py-2 border border-slate-200 rounded-lg bg-slate-100 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-all text-sm" autocomplete="off">
        <div id="searchResults" class="absolute mt-2 w-full bg-white rounded-lg shadow-xl border border-slate-100 hidden overflow-hidden max-h-96 overflow-y-auto z-50"></div>
      </div>

      ${navButtonsHtml}
    </div>
  </header>

  <main class="flex-grow w-full max-w-7xl mx-auto px-4 py-8 animate-fade-in">
      ${mainBodyHtml}
  </main>

  <footer class="border-t border-slate-200 bg-white py-6 mt-auto">
    <div class="max-w-4xl mx-auto px-4 text-center text-slate-500 text-sm">
      &copy; 2025 LinuxPoy
    </div>
  </footer>

  <script>
    const PAGE_TYPE = '${pageType}';
    const SEARCH_DATA = ${safeSearchData}; 
    const searchInput = document.getElementById('searchInput');
    const searchResults = document.getElementById('searchResults');
    
    let matches = [];
    let currentMatchIndex = -1;

    // --- 1. SEARCH INPUT HANDLER ---
    searchInput.addEventListener('input', (e) => {
      const query = e.target.value.trim();
      if (PAGE_TYPE === 'home') handleGlobalSearch(query);
      else handleLocalSearch(query);
    });

    // --- 2. GLOBAL SEARCH (HOME) ---
    function handleGlobalSearch(query) {
       if (!query) { searchResults.classList.add('hidden'); return; }
       const qLower = query.toLowerCase();
       let resultsHtml = '';
       let hasResults = false;

       SEARCH_DATA.forEach(item => {
         const nameMatch = item.name.toLowerCase().includes(qLower);
         const regex = new RegExp(query.replace(/[.*+?^%\${}()|[\\]\\\\]/g, '\\\\$&'), 'gi');
         let contentMatches = [];
         let match;
         while ((match = regex.exec(item.contentRaw)) !== null) {
            contentMatches.push(match.index);
            if (contentMatches.length >= 5) break; 
         }

         if (nameMatch || contentMatches.length > 0) {
            hasResults = true;
            resultsHtml += \`
              <div class="bg-slate-50 px-4 py-2 border-b border-slate-100 font-semibold text-xs text-slate-500 uppercase flex justify-between">
                <span>\${item.name}</span>
                <span class="text-indigo-400">\${contentMatches.length} จุด</span>
              </div>
            \`;

            if (contentMatches.length > 0) {
              contentMatches.forEach((idx, i) => {
                 const start = Math.max(0, idx - 25);
                 const end = Math.min(item.contentRaw.length, idx + 60);
                 let snippet = '...' + item.contentRaw.substring(start, end) + '...';
                 snippet = snippet.replace(new RegExp(query, 'gi'), m => \`<span class="bg-yellow-200 font-bold">\${m}</span>\`);
                 
                 resultsHtml += \`
                    <a href="/doc/\${encodeURIComponent(item.file)}?q=\${encodeURIComponent(query)}&idx=\${i}" class="block px-4 py-2 hover:bg-indigo-50 border-b border-slate-50 transition">
                      <div class="text-sm text-slate-700 pl-2 border-l-2 border-indigo-200">\${snippet}</div>
                    </a>
                 \`;
              });
            } else {
               resultsHtml += \`
                  <a href="/doc/\${encodeURIComponent(item.file)}?q=\${encodeURIComponent(query)}" class="block px-4 py-3 hover:bg-indigo-50 text-indigo-600 font-bold">
                    เปิดไฟล์ \${item.name}
                  </a>
               \`;
            }
         }
       });

       if (hasResults) {
         searchResults.innerHTML = resultsHtml;
         searchResults.classList.remove('hidden');
       } else {
         searchResults.innerHTML = '<div class="p-4 text-center text-slate-500 text-sm">ไม่พบข้อมูล</div>';
         searchResults.classList.remove('hidden');
       }
    }

    // --- 3. LOCAL SEARCH (DOC) ---
    function handleLocalSearch(query) {
       clearHighlights();
       
       const controls = document.getElementById('searchControls');
       const sidebarWrapper = document.getElementById('searchSidebarWrapper');
       
       if (!query) {
         if(controls) controls.classList.add('hidden');
         // Hide Sidebar: opacity 0, width 0, no pointer events
         if(sidebarWrapper) {
            sidebarWrapper.classList.remove('opacity-100', 'pointer-events-auto', 'w-72');
            sidebarWrapper.classList.add('opacity-0', 'pointer-events-none', 'w-0');
         }
         return;
       }

       const article = document.querySelector('article');
       if (!article) return;
       
       article.normalize(); 

       const regex = new RegExp('(' + query.replace(/[.*+?^%\${}()|[\\]\\\\]/g, '\\\\$&') + ')', 'gi');
       const walker = document.createTreeWalker(article, NodeFilter.SHOW_TEXT, null, false);
       const textNodes = [];
       while(walker.nextNode()) textNodes.push(walker.currentNode);

       matches = [];
       
       textNodes.forEach(node => {
          if (regex.test(node.nodeValue)) {
             const span = document.createElement('span');
             span.innerHTML = node.nodeValue.replace(regex, '<mark class="highlight">$1</mark>');
             
             const fragment = document.createDocumentFragment();
             while (span.firstChild) {
                fragment.appendChild(span.firstChild);
             }
             
             const parent = node.parentNode;
             const insertedChildren = Array.from(fragment.children);
             parent.replaceChild(fragment, node);

             insertedChildren.forEach(child => {
                if (child.tagName === 'MARK') {
                   let context = parent.textContent || "";
                   context = context.substring(0, 60); 
                   matches.push({ element: child, context: context });
                }
             });
          }
       });

       updateSearchUI(matches.length > 0);
       renderSidebarList();
       
       if (matches.length > 0) {
         currentMatchIndex = -1;
         activateMatch(0);
       }
    }

    function clearHighlights() {
       const marks = document.querySelectorAll('mark.highlight');
       const article = document.querySelector('article');
       
       marks.forEach(mark => {
          const text = document.createTextNode(mark.textContent);
          mark.parentNode.replaceChild(text, mark);
       });
       
       if(article) article.normalize();
       matches = [];
    }

    function updateSearchUI(hasMatches) {
       const controls = document.getElementById('searchControls');
       const sidebarWrapper = document.getElementById('searchSidebarWrapper');
       const sidebarCount = document.getElementById('sidebarCount');
       const counter = document.getElementById('matchCounter');

       if (hasMatches) {
          controls.classList.remove('hidden');
          controls.classList.add('flex');
          
          // Show Sidebar: width 72, opacity 100
          if(sidebarWrapper) {
             sidebarWrapper.classList.remove('opacity-0', 'pointer-events-none', 'w-0');
             sidebarWrapper.classList.add('opacity-100', 'pointer-events-auto', 'w-72');
          }

          sidebarCount.textContent = matches.length;
          counter.textContent = \`1/\${matches.length}\`;
       } else {
          controls.classList.add('hidden');
          // Hide Sidebar
          if(sidebarWrapper) {
             sidebarWrapper.classList.remove('opacity-100', 'pointer-events-auto', 'w-72');
             sidebarWrapper.classList.add('opacity-0', 'pointer-events-none', 'w-0');
          }
       }
    }

    function renderSidebarList() {
       const list = document.getElementById('sidebarList');
       if(!list) return;
       
       list.innerHTML = '';
       matches.forEach((m, i) => {
          const div = document.createElement('div');
          div.className = 'search-match-item p-3 text-slate-600 border-b border-slate-50 last:border-0';
          div.innerHTML = \`
            <div class="flex items-start gap-2">
               <span class="font-mono font-bold text-xs text-indigo-400 mt-0.5">#\${i+1}</span> 
               <span class="line-clamp-2 leading-snug">\${m.context}</span>
            </div>
          \`;
          div.onclick = () => activateMatch(i);
          list.appendChild(div);
       });
    }

    function activateMatch(index) {
       if (matches.length === 0) return;
       
       if (currentMatchIndex >= 0 && matches[currentMatchIndex]) {
          matches[currentMatchIndex].element.classList.remove('active');
          const oldItems = document.querySelectorAll('.search-match-item');
          if(oldItems[currentMatchIndex]) oldItems[currentMatchIndex].classList.remove('active');
       }

       currentMatchIndex = index;
       if (currentMatchIndex >= matches.length) currentMatchIndex = 0;
       if (currentMatchIndex < 0) currentMatchIndex = matches.length - 1;

       const match = matches[currentMatchIndex];
       match.element.classList.add('active');
       match.element.scrollIntoView({behavior: "smooth", block: "center"});

       const items = document.querySelectorAll('.search-match-item');
       if(items[currentMatchIndex]) {
          items[currentMatchIndex].classList.add('active');
          items[currentMatchIndex].scrollIntoView({behavior: "smooth", block: "nearest"});
       }

       document.getElementById('matchCounter').textContent = \`\${currentMatchIndex + 1}/\${matches.length}\`;
    }

    if (PAGE_TYPE === 'doc') {
       const nextBtn = document.getElementById('nextMatchBtn');
       const prevBtn = document.getElementById('prevMatchBtn');
       if(nextBtn) nextBtn.onclick = () => activateMatch(currentMatchIndex + 1);
       if(prevBtn) prevBtn.onclick = () => activateMatch(currentMatchIndex - 1);
    }

    document.addEventListener('DOMContentLoaded', () => {
       const urlParams = new URLSearchParams(window.location.search);
       const q = urlParams.get('q');
       const idx = parseInt(urlParams.get('idx')) || 0;

       if (q && PAGE_TYPE === 'doc') {
          searchInput.value = q;
          handleLocalSearch(q);
          setTimeout(() => {
             if (matches.length > 0) {
                activateMatch(idx < matches.length ? idx : 0);
             }
          }, 300);
       } else {
          const scrollKey = 'scrollPos-' + window.location.pathname;
          const savedPos = localStorage.getItem(scrollKey);
          if (savedPos) {
             setTimeout(() => window.scrollTo({ top: parseInt(savedPos), behavior: 'auto' }), 0);
          }
       }

       window.addEventListener('scroll', () => {
          if (!searchInput.value) { 
             localStorage.setItem('scrollPos-' + window.location.pathname, window.scrollY);
          }
       });
    });

    document.addEventListener('click', (e) => {
      if (!searchInput.contains(e.target) && !searchResults.contains(e.target)) {
        searchResults.classList.add('hidden');
      }
    });
  </script>
</body>
</html>`;
}

// --- 4. ROUTES ---
app.get('/', (req, res) => {
  const allDocs = getDocIndex();
  let tocHtml = `
    <div class="prose prose-slate max-w-none mb-10 text-center">
      <h1 class="text-4xl font-bold text-slate-800 mb-4">ยินดีต้อนรับสู่ LinuxPoy</h1>
      <p class="text-slate-600 leading-relaxed max-w-2xl mx-auto">
        เป็นโพยเหมือนในเอกสาร 100% ไม่มีระบบการส่งข้อความ การแก้ไขข้อความ การแก้ไขไฟล์
        เป็น static .md reader ไม่มีการเชื่อมต่อกับ AI ใดๆ ทั้งสิ้น
      </p>
      
      <div class="mt-6 flex justify-center gap-3">
        <a href="https://drive.google.com/file/d/1EgsJgzcqF_raQdWWT_EHUUbscquw5zcl/view?usp=sharing" target="_blank" class="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition text-sm font-medium shadow-sm hover:shadow-md">
           <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
           ดูโพย (PDF)
         </a>

         <a href="https://github.com/Phattharaphum/LinuxPoy" target="_blank" class="inline-flex items-center gap-2 px-4 py-2 bg-slate-800 text-white rounded-lg hover:bg-slate-900 transition text-sm font-medium shadow-sm hover:shadow-md">
           <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path fill-rule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" clip-rule="evenodd"></path></svg>
           ดูโค้ด (Source Code)
         </a>
      </div>
    </div>

    <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
      ${allDocs.map(item => `
        <a href="/doc/${encodeURIComponent(item.file)}" class="group block p-5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-white hover:border-indigo-300 hover:shadow-md transition-all duration-200">
          <div class="flex items-center justify-between mb-2">
            <span class="text-2xl group-hover:scale-110 transition-transform duration-200">🐧</span>
            <svg class="w-5 h-5 text-slate-300 group-hover:text-indigo-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7"></path></svg>
          </div>
          <h3 class="font-semibold text-lg text-slate-800 group-hover:text-indigo-600 transition-colors">${item.name}</h3>
        </a>
      `).join('')}
    </div>
    ${allDocs.length === 0 ? '<div class="text-center py-10 text-slate-400">ยังไม่มีไฟล์เอกสารในโฟลเดอร์ doc/</div>' : ''}
  `;
  res.send(renderPage({ title: 'สารบัญ', content: tocHtml, pageType: 'home', searchData: allDocs }));
});

app.get('/doc/:file', (req, res) => {
  const requestedFile = req.params.file;
  if (requestedFile.includes('..')) return res.status(400).send('Bad Request');
  const filePath = path.join(DOC_DIR, requestedFile);
  if (!filePath.startsWith(DOC_DIR)) return res.status(403).send('Forbidden');

  fs.readFile(filePath, 'utf8', (err, content) => {
    if (err) return res.status(404).send(renderPage({ title: 'ไม่พบไฟล์', pageType: 'doc', content: '<div class="text-center py-20 text-slate-500">ไม่พบเอกสาร</div>', searchData: [] }));

    const htmlContent = `
      <div class="mb-6 pb-6 border-b border-slate-100 flex items-center justify-between">
         <h1 class="text-3xl md:text-4xl font-bold text-slate-800">${requestedFile.replace('.md', '')}</h1>
         <div class="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">โพย</div>
      </div>
      <article class="prose prose-slate prose-lg max-w-none prose-headings:font-bold prose-headings:text-slate-800 prose-a:text-indigo-600 prose-a:no-underline hover:prose-a:underline prose-code:text-rose-500 prose-code:bg-slate-100 prose-code:px-1 prose-code:py-0.5 prose-code:rounded prose-code:before:content-none prose-code:after:content-none prose-pre:bg-[#22272e] prose-pre:p-0">
        ${marked(content)}
      </article>
    `;
    res.send(renderPage({ title: requestedFile, content: htmlContent, pageType: 'doc', searchData: [] }));
  });
});

app.listen(PORT, () => console.log(`LinuxPoy Server running at http://localhost:${PORT}`));

