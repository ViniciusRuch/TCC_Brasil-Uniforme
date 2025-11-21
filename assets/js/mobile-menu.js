/**
 * MOBILE MENU CONTROLLER
 * Controla a abertura e fechamento do menu lateral em dispositivos móveis
 * 
 * @author [Seu Nome]
 * @version 1.0
 */

class MobileMenuController {
    constructor() {
        this.sidebar = null;
        this.menuToggle = null;
        this.overlay = null;
        this.init();
    }

    init() {
        // Criar botão de toggle se não existir
        this.createMenuToggle();
        
        // Criar overlay se não existir
        this.createOverlay();
        
        // Obter elementos
        this.sidebar = document.querySelector('.sidebar');
        this.menuToggle = document.querySelector('.menu-toggle');
        this.overlay = document.querySelector('.sidebar-overlay');
        
        // Configurar eventos
        this.setupEvents();
        
        console.log('Mobile Menu Controller inicializado');
    }

    createMenuToggle() {
        // Verificar se já existe
        if (document.querySelector('.menu-toggle')) {
            return;
        }

        const button = document.createElement('button');
        button.className = 'menu-toggle';
        button.innerHTML = '☰';
        button.setAttribute('aria-label', 'Menu');
        
        document.body.appendChild(button);
    }

    createOverlay() {
        // Verificar se já existe
        if (document.querySelector('.sidebar-overlay')) {
            return;
        }

        const overlay = document.createElement('div');
        overlay.className = 'sidebar-overlay';
        
        document.body.appendChild(overlay);
    }

    setupEvents() {
        if (!this.menuToggle || !this.sidebar || !this.overlay) {
            console.error('Elementos do menu não encontrados');
            return;
        }

        // Click no botão de menu
        this.menuToggle.addEventListener('click', () => {
            this.toggleMenu();
        });

        // Click no overlay
        this.overlay.addEventListener('click', () => {
            this.closeMenu();
        });

        // Click nos links do menu (fecha o menu em mobile)
        const menuLinks = this.sidebar.querySelectorAll('.sidebar-menu a');
        menuLinks.forEach(link => {
            link.addEventListener('click', () => {
                if (window.innerWidth <= 768) {
                    this.closeMenu();
                }
            });
        });

        // ESC para fechar
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeMenu();
            }
        });

        // Fechar menu ao redimensionar para desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth > 768) {
                this.closeMenu();
            }
        });
    }

    toggleMenu() {
        if (this.sidebar.classList.contains('active')) {
            this.closeMenu();
        } else {
            this.openMenu();
        }
    }

    openMenu() {
        this.sidebar.classList.add('active');
        this.overlay.classList.add('active');
        document.body.style.overflow = 'hidden'; // Prevenir scroll do body
    }

    closeMenu() {
        this.sidebar.classList.remove('active');
        this.overlay.classList.remove('active');
        document.body.style.overflow = ''; // Restaurar scroll
    }
}

// Inicializar quando o DOM estiver pronto
document.addEventListener('DOMContentLoaded', () => {
    // Só inicializar se existir sidebar na página
    if (document.querySelector('.sidebar')) {
        new MobileMenuController();
    }
});
