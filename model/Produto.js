/**
 * MODEL: Produto
 * Representa um produto/uniforme no sistema
 * Responsável pela estrutura de dados e operações de banco de dados
 * 
 * @author [Seu Nome]
 * @version 1.0
 */

class Produto {
    /**
     * Construtor da classe Produto
     * @param {Object} dados - Dados do produto
     */
    constructor(dados = {}) {
        this.id = dados.id || null;
        this.nome = dados.nome || '';
        this.codigo = dados.codigo || '';
        this.categoria = dados.categoria || '';
        this.tipo = dados.tipo || '';
        this.tamanho = dados.tamanho || '';
        this.cor = dados.cor || '';
        this.preco = parseFloat(dados.preco) || 0;
        this.custo = parseFloat(dados.custo) || 0;
        this.estoque = parseInt(dados.estoque) || 0;
        this.estoqueMinimo = parseInt(dados.estoqueMinimo) || 0;
        this.descricao = dados.descricao || '';
        this.dataCadastro = dados.dataCadastro || new Date();
        this.ativo = dados.ativo !== undefined ? dados.ativo : true;
    }

    /**
     * Valida os dados do produto
     * @returns {Object} - {valido: boolean, erros: array}
     */
    validar() {
        const erros = [];

        if (!this.nome || this.nome.trim() === '') {
            erros.push('Nome do produto é obrigatório');
        }

        if (!this.codigo || this.codigo.trim() === '') {
            erros.push('Código do produto é obrigatório');
        }

        if (!this.categoria || this.categoria.trim() === '') {
            erros.push('Categoria é obrigatória');
        }

        if (this.preco <= 0) {
            erros.push('Preço deve ser maior que zero');
        }

        if (this.estoque < 0) {
            erros.push('Estoque não pode ser negativo');
        }

        return {
            valido: erros.length === 0,
            erros: erros
        };
    }

    /**
     * Converte o objeto para formato JSON
     * @returns {Object}
     */
    toJSON() {
        return {
            nome: this.nome,
            codigo: this.codigo,
            categoria: this.categoria,
            tipo: this.tipo,
            tamanho: this.tamanho,
            cor: this.cor,
            preco: this.preco,
            custo: this.custo,
            estoque: this.estoque,
            estoqueMinimo: this.estoqueMinimo,
            descricao: this.descricao,
            dataCadastro: this.dataCadastro,
            ativo: this.ativo
        };
    }

    /**
     * Salva o produto no banco de dados
     * @returns {Promise<string>} - ID do produto salvo
     */
    async salvar() {
        try {
            const validacao = this.validar();
            
            if (!validacao.valido) {
                throw new Error(validacao.erros.join(', '));
            }

            const docRef = await firebaseDB.collection('produtos').add(this.toJSON());
            this.id = docRef.id;
            
            return docRef.id;
        } catch (error) {
            console.error('Erro ao salvar produto:', error);
            throw error;
        }
    }

    /**
     * Atualiza o produto no banco de dados
     * @returns {Promise<void>}
     */
    async atualizar() {
        try {
            if (!this.id) {
                throw new Error('ID do produto não definido');
            }

            const validacao = this.validar();
            
            if (!validacao.valido) {
                throw new Error(validacao.erros.join(', '));
            }

            await firebaseDB.collection('produtos').doc(this.id).update(this.toJSON());
        } catch (error) {
            console.error('Erro ao atualizar produto:', error);
            throw error;
        }
    }

    /**
     * Exclui o produto do banco de dados
     * @returns {Promise<void>}
     */
    async excluir() {
        try {
            if (!this.id) {
                throw new Error('ID do produto não definido');
            }

            await firebaseDB.collection('produtos').doc(this.id).delete();
        } catch (error) {
            console.error('Erro ao excluir produto:', error);
            throw error;
        }
    }

    /**
     * Busca um produto por ID
     * @param {string} id - ID do produto
     * @returns {Promise<Produto|null>}
     */
    static async buscarPorId(id) {
        try {
            const doc = await firebaseDB.collection('produtos').doc(id).get();
            
            if (doc.exists) {
                const dados = doc.data();
                dados.id = doc.id;
                return new Produto(dados);
            }
            
            return null;
        } catch (error) {
            console.error('Erro ao buscar produto:', error);
            throw error;
        }
    }

    /**
     * Lista todos os produtos
     * @returns {Promise<Array<Produto>>}
     */
    static async listarTodos() {
        try {
            const snapshot = await firebaseDB.collection('produtos')
                .orderBy('nome')
                .get();
            
            const produtos = [];
            
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                produtos.push(new Produto(dados));
            });
            
            return produtos;
        } catch (error) {
            console.error('Erro ao listar produtos:', error);
            throw error;
        }
    }

    /**
     * Busca produtos por nome
     * @param {string} termo - Termo de busca
     * @returns {Promise<Array<Produto>>}
     */
    static async buscarPorNome(termo) {
        try {
            const snapshot = await firebaseDB.collection('produtos')
                .where('nome', '>=', termo)
                .where('nome', '<=', termo + '\uf8ff')
                .get();
            
            const produtos = [];
            
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                produtos.push(new Produto(dados));
            });
            
            return produtos;
        } catch (error) {
            console.error('Erro ao buscar produtos:', error);
            throw error;
        }
    }

    /**
     * Lista produtos com estoque baixo
     * @returns {Promise<Array<Produto>>}
     */
    static async listarEstoqueBaixo() {
        try {
            const snapshot = await firebaseDB.collection('produtos').get();
            const produtos = [];
            
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                const produto = new Produto(dados);
                
                if (produto.estoque <= produto.estoqueMinimo) {
                    produtos.push(produto);
                }
            });
            
            return produtos;
        } catch (error) {
            console.error('Erro ao listar produtos com estoque baixo:', error);
            throw error;
        }
    }

    /**
     * Atualiza quantidade em estoque
     * @param {string} id - ID do produto
     * @param {number} quantidade - Quantidade a adicionar (positivo) ou remover (negativo)
     * @returns {Promise<void>}
     */
    static async atualizarEstoque(id, quantidade) {
        try {
            const produto = await Produto.buscarPorId(id);
            
            if (!produto) {
                throw new Error('Produto não encontrado');
            }
            
            produto.estoque += quantidade;
            
            if (produto.estoque < 0) {
                throw new Error('Estoque não pode ficar negativo');
            }
            
            await produto.atualizar();
        } catch (error) {
            console.error('Erro ao atualizar estoque:', error);
            throw error;
        }
    }
}