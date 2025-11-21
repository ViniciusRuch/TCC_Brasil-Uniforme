
class AuthController {
    constructor() {
        this.usuarioAtual = null;
        this.inicializar();
    }


    inicializar() {
        console.log('AuthController inicializado');
        
        firebaseAuth.onAuthStateChanged((user) => {
            this.usuarioAtual = user;
            this.handleAuthStateChanged(user);
        });
    }

    /**
     * Trata mudanças no estado de autenticação
     * @param {Object} user - Usuário autenticado ou null
     */
    handleAuthStateChanged(user) {
        const paginaAtual = window.location.pathname;
        const isLoginPage = paginaAtual.includes('login.html') || paginaAtual.endsWith('/');

        if (user) {
            console.log('Usuário autenticado:', user.email);
            
            // Se estiver na página de login, redirecionar para home
            if (isLoginPage) {
                window.location.href = 'views/home.html';
            } else {
                this.atualizarInterfaceUsuario(user);
            }
        } else {
            console.log('Usuário não autenticado');
            
            // Se não estiver na página de login, redirecionar
            if (!isLoginPage) {
                window.location.href = '../index.html';
            }
        }
    }


    async login(email, password) {
        try {
            // Validações
            if (!email || !password) {
                throw new Error('E-mail e senha são obrigatórios');
            }

            if (!this.validarEmail(email)) {
                throw new Error('E-mail inválido');
            }

            // Autenticar no Firebase
            const userCredential = await firebaseAuth.signInWithEmailAndPassword(email, password);
            const user = userCredential.user;

            // Salvar informações no localStorage
            this.salvarSessao(user);

            console.log('Login realizado com sucesso');
            return userCredential;

        } catch (error) {
            console.error('Erro no login:', error);
            throw this.tratarErroAuth(error);
        }
    }

    /**
     * Realiza o logout
     * @returns {Promise<void>}
     */
    async logout() {
        try {
            await firebaseAuth.signOut();
            this.limparSessao();
            window.location.href = '../index.html';
            console.log('Logout realizado com sucesso');
        } catch (error) {
            console.error('Erro ao fazer logout:', error);
            throw new Error('Erro ao fazer logout');
        }
    }

    /**
     * Envia e-mail de recuperação de senha
     * @param {string} email - E-mail do usuário
     * @returns {Promise<void>}
     */
    async recuperarSenha(email) {
        try {
            if (!email) {
                throw new Error('E-mail é obrigatório');
            }

            if (!this.validarEmail(email)) {
                throw new Error('E-mail inválido');
            }

            await firebaseAuth.sendPasswordResetEmail(email);
            console.log('E-mail de recuperação enviado');
            
        } catch (error) {
            console.error('Erro ao recuperar senha:', error);
            throw this.tratarErroAuth(error);
        }
    }

    /**
     * Registra um novo usuário (para admin)
     * @param {string} email - E-mail do usuário
     * @param {string} password - Senha do usuário
     * @returns {Promise<Object>}
     */
    async registrar(email, password) {
        try {
            if (!email || !password) {
                throw new Error('E-mail e senha são obrigatórios');
            }

            if (!this.validarEmail(email)) {
                throw new Error('E-mail inválido');
            }

            if (password.length < 6) {
                throw new Error('Senha deve ter no mínimo 6 caracteres');
            }

            const userCredential = await firebaseAuth.createUserWithEmailAndPassword(email, password);
            console.log('Usuário registrado com sucesso');
            
            return userCredential;

        } catch (error) {
            console.error('Erro ao registrar usuário:', error);
            throw this.tratarErroAuth(error);
        }
    }

    /**
     * Verifica se o usuário está autenticado
     * @returns {boolean}
     */
    estaAutenticado() {
        return this.usuarioAtual !== null;
    }

    /**
     * Obtém o usuário atual
     * @returns {Object|null}
     */
    getUsuarioAtual() {
        return this.usuarioAtual;
    }

    /**
     * Protege uma página (usar em todas as páginas exceto login)
     */
    protegerPagina() {
        const user = firebaseAuth.currentUser;
        const sessaoValida = localStorage.getItem('userEmail');

        if (!user && !sessaoValida) {
            console.log('Acesso negado - redirecionando para login');
            window.location.href = '../index.html';
        }
    }

    /**
     * Salva informações da sessão no localStorage
     * @param {Object} user - Usuário autenticado
     */
    salvarSessao(user) {
        localStorage.setItem('userId', user.uid);
        localStorage.setItem('userEmail', user.email);
        localStorage.setItem('isLoggedIn', 'true');
        localStorage.setItem('loginTime', new Date().toISOString());
    }

    /**
     * Limpa informações da sessão
     */
    limparSessao() {
        localStorage.removeItem('userId');
        localStorage.removeItem('userEmail');
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('loginTime');
    }

    /**
     * Atualiza interface com informações do usuário
     * @param {Object} user - Usuário autenticado
     */
    atualizarInterfaceUsuario(user) {
        const userNameElement = document.querySelector('.user-info span');
        if (userNameElement) {
            const nome = user.email.split('@')[0];
            userNameElement.textContent = nome.charAt(0).toUpperCase() + nome.slice(1);
        }

        const avatarElement = document.querySelector('.user-avatar');
        if (avatarElement) {
            const inicial = user.email.charAt(0).toUpperCase();
            avatarElement.textContent = inicial;
        }
    }


    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    /**
     * Trata erros do Firebase Auth
     * @param {Error} error - Erro do Firebase
     * @returns {Error} - Erro tratado
     */
    tratarErroAuth(error) {
        let mensagem = 'Erro ao processar solicitação';

        switch (error.code) {
            case 'auth/invalid-email':
                mensagem = 'E-mail inválido';
                break;
            case 'auth/user-disabled':
                mensagem = 'Usuário desabilitado';
                break;
            case 'auth/user-not-found':
                mensagem = 'Usuário não encontrado';
                break;
            case 'auth/wrong-password':
                mensagem = 'Senha incorreta';
                break;
            case 'auth/invalid-credential':
                mensagem = 'E-mail ou senha incorretos';
                break;
            case 'auth/email-already-in-use':
                mensagem = 'E-mail já está em uso';
                break;
            case 'auth/weak-password':
                mensagem = 'Senha muito fraca';
                break;
            case 'auth/too-many-requests':
                mensagem = 'Muitas tentativas. Tente mais tarde';
                break;
            case 'auth/network-request-failed':
                mensagem = 'Erro de conexão. Verifique sua internet';
                break;
            default:
                mensagem = error.message || mensagem;
        }

        return new Error(mensagem);
    }


    configurarEventosLogin() {
        const form = document.getElementById('loginForm');
        
        if (form) {
            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                await this.handleLoginSubmit();
            });
        }
    }

    /**
     * Processa submit do formulário de login
     */
    async handleLoginSubmit() {
        try {
            // Mostrar loading
            this.mostrarLoading(true);
            this.esconderErro();

            // Obter valores
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;

            // Fazer login
            await this.login(email, password);

            // Redirecionar (será feito automaticamente pelo onAuthStateChanged)

        } catch (error) {
            console.error('Erro no login:', error);
            this.mostrarErro(error.message);
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Mostra/esconde loading
     * @param {boolean} mostrar
     */
    mostrarLoading(mostrar) {
        const loading = document.getElementById('loadingSpinner');
        const btnSubmit = document.querySelector('button[type="submit"]');

        if (loading) {
            loading.style.display = mostrar ? 'block' : 'none';
        }

        if (btnSubmit) {
            btnSubmit.disabled = mostrar;
        }
    }

    /**
     * Mostra mensagem de erro
     * @param {string} mensagem
     */
    mostrarErro(mensagem) {
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) {
            errorDiv.textContent = mensagem;
            errorDiv.style.display = 'block';
        }
    }

    
    esconderErro() {
        const errorDiv = document.getElementById('errorMessage');
        if (errorDiv) {
            errorDiv.style.display = 'none';
        }
    }
}

// Instanciar controller
const authController = new AuthController();

// Função global para logout (usar nos botões)
function logout() {
    authController.logout();
}

// Função global para recuperar senha
function recuperarSenha() {
    const email = document.getElementById('email').value.trim();
    
    authController.recuperarSenha(email)
        .then(() => {
            alert('E-mail de recuperação enviado! Verifique sua caixa de entrada.');
        })
        .catch((error) => {
            alert(error.message);
        });
}