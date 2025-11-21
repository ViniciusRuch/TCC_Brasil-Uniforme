/**
 * MODEL: Cliente
 * Representa um cliente da empresa
 * 
 * @author [Seu Nome]
 * @version 1.0
 */

class Cliente {
    constructor(dados = {}) {
        this.id = dados.id || null;
        this.tipoCliente = dados.tipoCliente || 'pj'; // pj ou pf
        this.nomeRazao = dados.nomeRazao || '';
        this.cpfCnpj = dados.cpfCnpj || '';
        this.inscricaoEstadual = dados.inscricaoEstadual || '';
        this.email = dados.email || '';
        this.telefone = dados.telefone || '';
        this.celular = dados.celular || '';
        this.contato = dados.contato || '';
        this.endereco = dados.endereco || '';
        this.bairro = dados.bairro || '';
        this.cidade = dados.cidade || '';
        this.estado = dados.estado || '';
        this.cep = dados.cep || '';
        this.observacoes = dados.observacoes || '';
        this.dataCadastro = dados.dataCadastro || new Date();
        this.ativo = dados.ativo !== undefined ? dados.ativo : true;
    }

    validar() {
        const erros = [];

        if (!this.nomeRazao || this.nomeRazao.trim() === '') {
            erros.push('Nome/Razão Social é obrigatório');
        }

        if (!this.cpfCnpj || this.cpfCnpj.trim() === '') {
            erros.push('CPF/CNPJ é obrigatório');
        }

        if (this.tipoCliente === 'pf' && !this.validarCPF(this.cpfCnpj)) {
            erros.push('CPF inválido');
        }

        if (this.tipoCliente === 'pj' && !this.validarCNPJ(this.cpfCnpj)) {
            erros.push('CNPJ inválido');
        }

        if (!this.email || this.email.trim() === '') {
            erros.push('E-mail é obrigatório');
        }

        if (!this.validarEmail(this.email)) {
            erros.push('E-mail inválido');
        }

        if (!this.telefone || this.telefone.trim() === '') {
            erros.push('Telefone é obrigatório');
        }

        return {
            valido: erros.length === 0,
            erros: erros
        };
    }

    validarCPF(cpf) {
        cpf = cpf.replace(/[^\d]/g, '');
        return cpf.length === 11;
    }

    validarCNPJ(cnpj) {
        cnpj = cnpj.replace(/[^\d]/g, '');
        return cnpj.length === 14;
    }

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    toJSON() {
        return {
            tipoCliente: this.tipoCliente,
            nomeRazao: this.nomeRazao,
            cpfCnpj: this.cpfCnpj,
            inscricaoEstadual: this.inscricaoEstadual,
            email: this.email,
            telefone: this.telefone,
            celular: this.celular,
            contato: this.contato,
            endereco: this.endereco,
            bairro: this.bairro,
            cidade: this.cidade,
            estado: this.estado,
            cep: this.cep,
            observacoes: this.observacoes,
            dataCadastro: this.dataCadastro,
            ativo: this.ativo
        };
    }

    async salvar() {
        try {
            const validacao = this.validar();
            if (!validacao.valido) {
                throw new Error(validacao.erros.join(', '));
            }

            const docRef = await firebaseDB.collection('clientes').add(this.toJSON());
            this.id = docRef.id;
            return docRef.id;
        } catch (error) {
            console.error('Erro ao salvar cliente:', error);
            throw error;
        }
    }

    async atualizar() {
        try {
            if (!this.id) {
                throw new Error('ID do cliente não definido');
            }

            const validacao = this.validar();
            if (!validacao.valido) {
                throw new Error(validacao.erros.join(', '));
            }

            await firebaseDB.collection('clientes').doc(this.id).update(this.toJSON());
        } catch (error) {
            console.error('Erro ao atualizar cliente:', error);
            throw error;
        }
    }

    async excluir() {
        try {
            if (!this.id) {
                throw new Error('ID do cliente não definido');
            }
            await firebaseDB.collection('clientes').doc(this.id).delete();
        } catch (error) {
            console.error('Erro ao excluir cliente:', error);
            throw error;
        }
    }

    static async buscarPorId(id) {
        try {
            const doc = await firebaseDB.collection('clientes').doc(id).get();
            if (doc.exists) {
                const dados = doc.data();
                dados.id = doc.id;
                return new Cliente(dados);
            }
            return null;
        } catch (error) {
            console.error('Erro ao buscar cliente:', error);
            throw error;
        }
    }

    static async listarTodos() {
        try {
            const snapshot = await firebaseDB.collection('clientes')
                .orderBy('nomeRazao')
                .get();
            
            const clientes = [];
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                clientes.push(new Cliente(dados));
            });
            
            return clientes;
        } catch (error) {
            console.error('Erro ao listar clientes:', error);
            throw error;
        }
    }

    static async buscarPorNome(termo) {
        try {
            const snapshot = await firebaseDB.collection('clientes')
                .where('nomeRazao', '>=', termo)
                .where('nomeRazao', '<=', termo + '\uf8ff')
                .get();
            
            const clientes = [];
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                clientes.push(new Cliente(dados));
            });
            
            return clientes;
        } catch (error) {
            console.error('Erro ao buscar clientes:', error);
            throw error;
        }
    }

    static async listarAtivos() {
        try {
            const snapshot = await firebaseDB.collection('clientes')
                .where('ativo', '==', true)
                .get();
            
            const clientes = [];
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                clientes.push(new Cliente(dados));
            });
            
            return clientes;
        } catch (error) {
            console.error('Erro ao listar clientes ativos:', error);
            throw error;
        }
    }
}