/**
 * 说说插件前端脚本
 * 支持客户端分页和图片预览
 */

(function () {
    'use strict';

    /**
     * 说说管理器
     */
    class ShuoshuoManager {
        constructor(container) {
            this.container = typeof container === 'string' ? document.querySelector(container) : container;
            this.data = [];
            this.pageSize = 10;
            this.currentPage = 1;
            this.totalPages = 1;
        }

        /**
         * 初始化
         */
        init() {
            if (!this.container) return;

            // 从页面内嵌数据加载
            const dataScript = document.getElementById('shuoshuo-data');
            if (dataScript) {
                try {
                    const json = JSON.parse(dataScript.textContent || '{}');
                    this.data = json.data || [];
                    this.pageSize = json.pageSize || 10;
                    this.totalPages = Math.ceil(this.data.length / this.pageSize);
                } catch (e) {
                    console.error('[shuoshuo] 解析数据失败:', e);
                }
            }

            this.bindEvents();
        }

        /**
         * 绑定事件
         */
        bindEvents() {
            // 分页按钮
            const pagination = this.container.querySelector('.shuoshuo-pagination');
            if (pagination) {
                pagination.addEventListener('click', (e) => {
                    const btn = e.target.closest('button');
                    if (!btn || btn.disabled) return;

                    const page = btn.dataset.page;
                    if (page === 'prev') {
                        this.goToPage(this.currentPage - 1);
                    } else if (page === 'next') {
                        this.goToPage(this.currentPage + 1);
                    } else {
                        this.goToPage(parseInt(page, 10));
                    }
                });
            }

            // 图片点击放大
            this.container.querySelectorAll('.shuoshuo-images img').forEach((img) => {
                img.addEventListener('click', () => this.showImagePreview(img.src));
            });
        }

        /**
         * 跳转页面
         */
        goToPage(page) {
            if (page < 1 || page > this.totalPages) return;
            this.currentPage = page;
            this.render();
            this.container.scrollIntoView({ behavior: 'smooth' });
        }

        /**
         * 渲染当前页
         */
        render() {
            const start = (this.currentPage - 1) * this.pageSize;
            const end = start + this.pageSize;
            const pageData = this.data.slice(start, end);

            // 更新列表
            const list = this.container.querySelector('.shuoshuo-list');
            if (list) {
                list.innerHTML = pageData.map((item) => this.renderItem(item)).join('');
            }

            // 更新分页
            this.updatePagination();

            // 重新绑定图片事件
            this.container.querySelectorAll('.shuoshuo-images img').forEach((img) => {
                img.addEventListener('click', () => this.showImagePreview(img.src));
            });
        }

        /**
         * 渲染单条说说
         */
        renderItem(item) {
            const date = new Date(item.date);
            const dateStr = date.toLocaleDateString('zh-CN', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit',
            });

            let html = `
                <li class="shuoshuo-item" data-id="${item.id}">
                    <div class="shuoshuo-header">
                        <div class="shuoshuo-meta">
                            <span class="shuoshuo-date">${dateStr}</span>
                        </div>
                    </div>
                    <div class="shuoshuo-content">${this.escapeHtml(item.content)}</div>
            `;

            // 图片
            if (item.images && item.images.length > 0) {
                html += '<div class="shuoshuo-images">';
                for (const img of item.images) {
                    html += `<img src="${img}" alt="" loading="lazy">`;
                }
                html += '</div>';
            }

            // 底部信息
            const hasFooter = (item.tags && item.tags.length) || item.location || item.mood;
            if (hasFooter) {
                html += '<div class="shuoshuo-footer">';

                if (item.tags && item.tags.length) {
                    html += '<div class="shuoshuo-tags">';
                    for (const tag of item.tags) {
                        html += `<span class="shuoshuo-tag">#${tag}</span>`;
                    }
                    html += '</div>';
                }

                if (item.location) {
                    html += `<span class="shuoshuo-location">${this.escapeHtml(item.location)}</span>`;
                }

                if (item.mood) {
                    html += `<span class="shuoshuo-mood">${this.escapeHtml(item.mood)}</span>`;
                }

                html += '</div>';
            }

            html += '</li>';
            return html;
        }

        /**
         * 更新分页状态
         */
        updatePagination() {
            const pagination = this.container.querySelector('.shuoshuo-pagination');
            if (!pagination) return;

            const prevBtn = pagination.querySelector('[data-page="prev"]');
            const nextBtn = pagination.querySelector('[data-page="next"]');
            const pageInfo = pagination.querySelector('.shuoshuo-page-info');

            if (prevBtn) prevBtn.disabled = this.currentPage === 1;
            if (nextBtn) nextBtn.disabled = this.currentPage === this.totalPages;
            if (pageInfo) pageInfo.textContent = `${this.currentPage} / ${this.totalPages}`;
        }

        /**
         * 图片预览
         */
        showImagePreview(src) {
            const overlay = document.createElement('div');
            overlay.className = 'shuoshuo-preview-overlay';
            overlay.style.cssText = `
                position: fixed; top: 0; left: 0; right: 0; bottom: 0;
                background: rgba(0,0,0,0.9); z-index: 9999;
                display: flex; align-items: center; justify-content: center;
                cursor: zoom-out;
            `;

            const img = document.createElement('img');
            img.src = src;
            img.style.cssText = 'max-width: 90%; max-height: 90%; object-fit: contain;';

            overlay.appendChild(img);
            overlay.addEventListener('click', () => overlay.remove());
            document.body.appendChild(overlay);
        }

        escapeHtml(str) {
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        }
    }

    // 自动初始化
    document.addEventListener('DOMContentLoaded', () => {
        const container = document.querySelector('.shuoshuo-page');
        if (container) {
            const manager = new ShuoshuoManager(container);
            manager.init();
        }
    });

    // 导出到全局
    window.ShuoshuoManager = ShuoshuoManager;
})();
