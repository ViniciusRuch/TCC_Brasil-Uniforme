/**
 * MODEL: Funcionario
 * Representa um funcionário da empresa
 * 
 * @author [Seu Nome]
 * @version 1.0
 */

class Funcionario {
    constructor(dados = {}) {
        this.id = dados.id || null;
        this.nome = dados.nome || '';
        this.cpf = dados.cpf || '';
        this.email = dados.email || '';
        this.telefone = dados.telefone || '';
        this.cargo = dados.cargo || '';
        this.salario = parseFloat(dados.salario) || 0;
        this.dataAdmissao = dados.dataAdmissao || new Date();
        this.endereco = dados.endereco || '';
        this.status = dados.status || 'ativo';
        this.dataCadastro = dados.dataCadastro || new Date();
    }

    validar() {
        const erros = [];

        if (!this.nome || this.nome.trim() === '') {
            erros.push('Nome é obrigatório');
        }

        if (!this.cpf || this.cpf.trim() === '') {
            erros.push('CPF é obrigatório');
        }

        if (!this.validarCPF(this.cpf)) {
            erros.push('CPF inválido');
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

        if (!this.cargo || this.cargo.trim() === '') {
            erros.push('Cargo é obrigatório');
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

    validarEmail(email) {
        const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return regex.test(email);
    }

    toJSON() {
        return {
            nome: this.nome,
            cpf: this.cpf,
            email: this.email,
            telefone: this.telefone,
            cargo: this.cargo,
            salario: this.salario,
            dataAdmissao: this.dataAdmissao,
            endereco: this.endereco,
            status: this.status,
            dataCadastro: this.dataCadastro
        };
    }

    async salvar() {
        try {
            const validacao = this.validar();
            if (!validacao.valido) {
                throw new Error(validacao.erros.join(', '));
            }

            const docRef = await firebaseDB.collection('funcionarios').add(this.toJSON());
            this.id = docRef.id;
            return docRef.id;
        } catch (error) {
            console.error('Erro ao salvar funcionário:', error);
            throw error;
        }
    }

    async atualizar() {
        try {
            if (!this.id) {
                throw new Error('ID do funcionário não definido');
            }

            const validacao = this.validar();
            if (!validacao.valido) {
                throw new Error(validacao.erros.join(', '));
            }

            await firebaseDB.collection('funcionarios').doc(this.id).update(this.toJSON());
        } catch (error) {
            console.error('Erro ao atualizar funcionário:', error);
            throw error;
        }
    }

    async excluir() {
        try {
            if (!this.id) {
                throw new Error('ID do funcionário não definido');
            }
            await firebaseDB.collection('funcionarios').doc(this.id).delete();
        } catch (error) {
            console.error('Erro ao excluir funcionário:', error);
            throw error;
        }
    }

    static async buscarPorId(id) {
        try {
            const doc = await firebaseDB.collection('funcionarios').doc(id).get();
            if (doc.exists) {
                const dados = doc.data();
                dados.id = doc.id;
                return new Funcionario(dados);
            }
            return null;
        } catch (error) {
            console.error('Erro ao buscar funcionário:', error);
            throw error;
        }
    }

    static async listarTodos() {
        try {
            const snapshot = await firebaseDB.collection('funcionarios')
                .orderBy('nome')
                .get();
            
            const funcionarios = [];
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                funcionarios.push(new Funcionario(dados));
            });
            
            return funcionarios;
        } catch (error) {
            console.error('Erro ao listar funcionários:', error);
            throw error;
        }
    }

    static async buscarPorCargo(cargo) {
        try {
            const snapshot = await firebaseDB.collection('funcionarios')
                .where('cargo', '==', cargo)
                .get();
            
            const funcionarios = [];
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                funcionarios.push(new Funcionario(dados));
            });
            
            return funcionarios;
        } catch (error) {
            console.error('Erro ao buscar por cargo:', error);
            throw error;
        }
    }

    static async listarAtivos() {
        try {
            const snapshot = await firebaseDB.collection('funcionarios')
                .where('status', '==', 'ativo')
                .get();
            
            const funcionarios = [];
            snapshot.forEach(doc => {
                const dados = doc.data();
                dados.id = doc.id;
                funcionarios.push(new Funcionario(dados));
            });
            
            return funcionarios;
        } catch (error) {
            console.error('Erro ao listar funcionários ativos:', error);
            throw error;
        }
    }
}