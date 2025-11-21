
class ProdutoController {
    constructor() {
        this.produtos = [];
        this.produtoEmEdicao = null;
        this.inicializar();
    }

    inicializar() {
        console.log('ProdutoController inicializado');
        this.configurarEventos();
        this.carregarProdutos();
    }

 
    configurarEventos() {
        const form = document.getElementById('formProduto');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        const btnBuscar = document.getElementById('btnBuscar');
        if (btnBuscar) {
            btnBuscar.addEventListener('click', () => this.buscarProdutos());
        }

        const btnLimpar = document.querySelector('button[type="reset"]');
        if (btnLimpar) {
            btnLimpar.addEventListener('click', () => this.limparFormulario());
        }
    }


    async handleSubmit(e) {
        e.preventDefault();

        try {
            this.mostrarLoading(true);

            // Coletar dados do formulário
            const dados = this.coletarDadosFormulario();

            // Criar ou atualizar produto
            if (this.produtoEmEdicao) {
                await this.atualizarProduto(dados);
            } else {
                await this.criarProduto(dados);
            }

            // Limpar formulário e recarregar lista
            this.limparFormulario();
            await this.carregarProdutos();

            this.mostrarMensagem('Produto salvo com sucesso!', 'success');

        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            this.mostrarMensagem('Erro ao salvar produto: ' + error.message, 'error');
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Coleta os dados do formulário
     * @returns {Object} - Dados do produto
     */
    coletarDadosFormulario() {
        return {
            nome: document.getElementById('nomeProduto').value,
            codigo: document.getElementById('codigo').value,
            categoria: document.getElementById('categoria').value,
            tipo: document.getElementById('tipo').value,
            tamanho: document.getElementById('tamanho').value,
            cor: document.getElementById('cor').value,
            preco: document.getElementById('preco').value,
            custo: document.getElementById('custo').value,
            estoque: document.getElementById('estoque').value,
            estoqueMinimo: document.getElementById('estoqueMinimo').value,
            descricao: document.getElementById('descricao').value
        };
    }

    /**
     * Cria um novo produto
     * @param {Object} dados - Dados do produto
     */
    async criarProduto(dados) {
        const produto = new Produto(dados);
        await produto.salvar();
    }

    /**
     * Atualiza um produto existente
     * @param {Object} dados - Dados do produto
     */
    async atualizarProduto(dados) {
        dados.id = this.produtoEmEdicao.id;
        const produto = new Produto(dados);
        await produto.atualizar();
        this.produtoEmEdicao = null;
    }

    /**
     * Carrega todos os produtos do banco
     */
    async carregarProdutos() {
        try {
            this.mostrarLoading(true);
            this.produtos = await Produto.listarTodos();
            this.renderizarTabela();
        } catch (error) {
            console.error('Erro ao carregar produtos:', error);
            this.mostrarMensagem('Erro ao carregar produtos', 'error');
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Busca produtos por nome
     */
    async buscarProdutos() {
        try {
            const termo = document.querySelector('.search-bar input').value;

            if (!termo || termo.trim() === '') {
                await this.carregarProdutos();
                return;
            }

            this.mostrarLoading(true);
            this.produtos = await Produto.buscarPorNome(termo);
            this.renderizarTabela();

            if (this.produtos.length === 0) {
                this.mostrarMensagem('Nenhum produto encontrado', 'info');
            }

        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
            this.mostrarMensagem('Erro ao buscar produtos', 'error');
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Renderiza a tabela de produtos
     */
    renderizarTabela() {
        const tbody = document.querySelector('table tbody');
        
        if (!tbody) {
            console.error('Elemento tbody não encontrado');
            return;
        }

        tbody.innerHTML = '';

        if (this.produtos.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 20px;">
                        Nenhum produto cadastrado
                    </td>
                </tr>
            `;
            return;
        }

        this.produtos.forEach(produto => {
            const tr = document.createElement('tr');
            
            // Destaque para estoque baixo
            if (produto.estoque <= produto.estoqueMinimo) {
                tr.style.backgroundColor = '#fff3cd';
            }

            tr.innerHTML = `
                <td>${produto.codigo}</td>
                <td>${produto.nome}</td>
                <td>${produto.categoria}</td>
                <td>${produto.tamanho}</td>
                <td>R$ ${produto.preco.toFixed(2)}</td>
                <td>${produto.estoque}</td>
                <td class="actions">
                    <button class="btn btn-sm btn-edit" onclick="produtoController.editarProduto('${produto.id}')">
                        Editar
                    </button>
                    <button class="btn btn-sm btn-delete" onclick="produtoController.excluirProduto('${produto.id}')">
                        Excluir
                    </button>
                </td>
            `;

            tbody.appendChild(tr);
        });
    }

    /**
     * Prepara o formulário para edição
     * @param {string} id - ID do produto
     */
    async editarProduto(id) {
        try {
            this.mostrarLoading(true);
            const produto = await Produto.buscarPorId(id);

            if (!produto) {
                this.mostrarMensagem('Produto não encontrado', 'error');
                return;
            }

            this.produtoEmEdicao = produto;

            // Preencher formulário
            document.getElementById('nomeProduto').value = produto.nome;
            document.getElementById('codigo').value = produto.codigo;
            document.getElementById('categoria').value = produto.categoria;
            document.getElementById('tipo').value = produto.tipo;
            document.getElementById('tamanho').value = produto.tamanho;
            document.getElementById('cor').value = produto.cor;
            document.getElementById('preco').value = produto.preco;
            document.getElementById('custo').value = produto.custo;
            document.getElementById('estoque').value = produto.estoque;
            document.getElementById('estoqueMinimo').value = produto.estoqueMinimo;
            document.getElementById('descricao').value = produto.descricao;

            // Alterar texto do botão
            document.querySelector('button[type="submit"]').textContent = 'Atualizar Produto';

            // Scroll para o formulário
            document.querySelector('.card').scrollIntoView({ behavior: 'smooth' });

        } catch (error) {
            console.error('Erro ao editar produto:', error);
            this.mostrarMensagem('Erro ao carregar dados do produto', 'error');
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Exclui um produto
     * @param {string} id - ID do produto
     */
    async excluirProduto(id) {
        if (!confirm('Deseja realmente excluir este produto?')) {
            return;
        }

        try {
            this.mostrarLoading(true);
            const produto = await Produto.buscarPorId(id);

            if (!produto) {
                this.mostrarMensagem('Produto não encontrado', 'error');
                return;
            }

            await produto.excluir();
            await this.carregarProdutos();

            this.mostrarMensagem('Produto excluído com sucesso!', 'success');

        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            this.mostrarMensagem('Erro ao excluir produto', 'error');
        } finally {
            this.mostrarLoading(false);
        }
    }

    /**
     * Limpa o formulário
     */
    limparFormulario() {
        document.getElementById('formProduto').reset();
        this.produtoEmEdicao = null;
        document.querySelector('button[type="submit"]').textContent = 'Salvar Produto';
    }

    /**
     * Mostra/esconde loading
     * @param {boolean} mostrar
     */
    mostrarLoading(mostrar) {
        // Implementar indicador de loading
        const loading = document.getElementById('loading');
        if (loading) {
            loading.style.display = mostrar ? 'block' : 'none';
        }
    }

    /**
     * Mostra mensagem para o usuário
     * @param {string} mensagem - Texto da mensagem
     * @param {string} tipo - Tipo: success, error, info
     */
    mostrarMensagem(mensagem, tipo = 'info') {
        // Criar elemento de mensagem
        const div = document.createElement('div');
        div.className = `alert alert-${tipo}`;
        div.textContent = mensagem;
        div.style.position = 'fixed';
        div.style.top = '20px';
        div.style.right = '20px';
        div.style.padding = '15px 20px';
        div.style.borderRadius = '5px';
        div.style.zIndex = '9999';
        div.style.minWidth = '250px';

        // Cores baseadas no tipo
        const cores = {
            success: { bg: '#d4edda', text: '#155724', border: '#c3e6cb' },
            error: { bg: '#f8d7da', text: '#721c24', border: '#f5c6cb' },
            info: { bg: '#d1ecf1', text: '#0c5460', border: '#bee5eb' }
        };

        const cor = cores[tipo] || cores.info;
        div.style.backgroundColor = cor.bg;
        div.style.color = cor.text;
        div.style.border = `1px solid ${cor.border}`;

        document.body.appendChild(div);

        // Remover após 3 segundos
        setTimeout(() => {
            div.remove();
        }, 3000);
    }
}

// Instanciar controller quando a página carregar
let produtoController;

document.addEventListener('DOMContentLoaded', () => {
    produtoController = new ProdutoController();
});