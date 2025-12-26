/**
 * Default Hello Theme - 客户端脚本
 */

(function() {
    'use strict';

    // 代码块复制功能
    function initCodeCopy() {
        const codeBlocks = document.querySelectorAll('pre code');
        codeBlocks.forEach(function(block) {
            const pre = block.parentElement;
            if (!pre) return;

            const copyBtn = document.createElement('button');
            copyBtn.className = 'code-copy-btn';
            copyBtn.textContent = 'Copy';
            copyBtn.style.cssText = 'position:absolute;top:8px;right:8px;padding:4px 8px;font-size:12px;background:#6366f1;color:white;border:none;border-radius:4px;cursor:pointer;opacity:0;transition:opacity 0.2s;';
            
            copyBtn.addEventListener('click', function() {
                navigator.clipboard.writeText(block.textContent || '').then(function() {
                    copyBtn.textContent = 'Copied!';
                    setTimeout(function() {
                        copyBtn.textContent = 'Copy';
                    }, 2000);
                });
            });

            pre.style.position = 'relative';
            pre.appendChild(copyBtn);
            
            pre.addEventListener('mouseenter', function() {
                copyBtn.style.opacity = '1';
            });
            pre.addEventListener('mouseleave', function() {
                copyBtn.style.opacity = '0';
            });
        });
    }

    // 平滑滚动
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(function(anchor) {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (!href || href === '#') return;
                
                const target = document.querySelector(href);
                if (target) {
                    e.preventDefault();
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    // 返回顶部
    function initBackToTop() {
        const btn = document.createElement('button');
        btn.className = 'back-to-top';
        btn.innerHTML = '↑';
        btn.style.cssText = 'position:fixed;bottom:20px;right:20px;display:none;width:40px;height:40px;border:none;border-radius:50%;background:#6366f1;color:white;cursor:pointer;font-size:18px;z-index:1000;transition:opacity 0.2s;';
        document.body.appendChild(btn);

        window.addEventListener('scroll', function() {
            btn.style.display = window.scrollY > 300 ? 'block' : 'none';
        });

        btn.addEventListener('click', function() {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    }

    // 初始化
    document.addEventListener('DOMContentLoaded', function() {
        initCodeCopy();
        initSmoothScroll();
        initBackToTop();
    });
})();
