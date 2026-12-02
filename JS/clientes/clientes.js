import { SUPABASE_KEY, CLIENTES_ENDPOINT } from "./config.js";

// Verifique se no HTML o id está com "L" maiúsculo mesmo
const listaClientes = document.getElementById("lista-clientes");

const formulario = document.getElementById("form-cliente");

const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");
const campoTelefone = document.getElementById("telefone");
const campoEmpresa = document.getElementById("empresa");

const campoId = document.getElementById("cliente-id");

const tituloFormulario = document.getElementById("form-titulo");
const botaoSalvar = document.getElementById("btn-salvar");
const botaoCancelar = document.getElementById("btn-cancelar");

const mensagem = document.getElementById("mensagem");

async function carregarClientes() {
    try {
        const resposta = await fetch(CLIENTES_ENDPOINT, {
            method: "GET",
            headers: {
                "apikey": SUPABASE_KEY,
                "Authorization": `Bearer ${SUPABASE_KEY}` // Corrigido: adicionado o "h"
            }
        });

        if (!resposta.ok) {
            throw new Error(`Erro HTTP: ${resposta.status}`);
        }

        const clientes = await resposta.json();
        exibirClientes(clientes);

    } catch (erro) {
        console.error("Erro: ", erro);

        listaClientes.innerHTML = `
            <tr>
                <td colspan="6">
                    Não foi possível carregar os clientes.
                </td>
            </tr>
        `;
    }
}

function exibirClientes(clientes) {
    listaClientes.innerHTML = "";

    if (clientes.length === 0) {
        listaClientes.innerHTML = `
            <tr>
                <td colspan="6">
                    Nenhum cliente cadastrado.
                </td>
            </tr>
        `;
        return;
    }

    clientes.forEach(cliente => {
        const linha = document.createElement("tr");

        const id = document.createElement("td");
        const nome = document.createElement("td");
        const email = document.createElement("td");
        const telefone = document.createElement("td");
        const empresa = document.createElement("td");
        const acoes = document.createElement("td");

        id.textContent = cliente.id;
        nome.textContent = cliente.nome;
        email.textContent = cliente.email;
        telefone.textContent = cliente.telefone || "—";
        empresa.textContent = cliente.empresa || "—";

        const botaoEditar = document.createElement("button");

        botaoEditar.textContent = "Editar";
        botaoEditar.type = "button";
        botaoEditar.classList.add("btn-editar");

        botaoEditar.addEventListener("click", function () {
            editarCliente(cliente);
        });

        acoes.appendChild(botaoEditar);

        const botaoExcluir = document.createElement("button");

        botaoExcluir.textContent = "Excluir";
        botaoExcluir.type = "button";
        botaoExcluir.classList.add("btn-excluir");

        botaoExcluir.addEventListener("click", function () {
            excluirCliente(cliente.id);
        });

        acoes.appendChild(botaoExcluir);

        linha.append(id, nome, email, telefone, empresa, acoes);
        listaClientes.appendChild(linha);
    });
}

function editarCliente(cliente) {


    campoId.value = cliente.id;
    campoNome.value = cliente.nome;
    campoEmail.value = cliente.email;
    campoTelefone.value = cliente.telefone || "";
    campoEmpresa.value = cliente.empresa || "";


    tituloFormulario.textContent = "Editar cliente";
    botaoSalvar.textContent = "Salvar alterações";
    botaoCancelar.hidden = false;


    formulario.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

async function atualizarCliente() {

    const id = campoId.value;

    const dadosAtualizados = {
        nome: campoNome.value.trim(),
        email: campoEmail.value.trim(),
        telefone: campoTelefone.value.trim() || null,
        empresa: campoEmpresa.value.trim() || null
    };

    // Monta a URL com o filtro pelo ID
    const url = new URL(CLIENTES_ENDPOINT);
    url.searchParams.set("id", `eq.${id}`);

    try {
        const resposta = await fetch(url, {
            method: "PATCH",
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                Prefer: "return=representation"
            },
            body: JSON.stringify(dadosAtualizados)
        });

        if (!resposta.ok) {
            const erroAPI = await resposta.json();
            throw new Error(erroAPI.message || "Erro ao atualizar cliente.");
        }

        const clienteAtualizado = await resposta.json();

        console.log("Cliente atualizado:", clienteAtualizado);

        mensagem.textContent = "Cliente atualizado com sucesso!";
        mensagem.style.color = "#00e5ff";

        cancelarEdicao();

        await carregarClientes();

    } catch (erro) {
    console.error("Erro ao cadastrar:", erro);

    if (erro.message.includes("clientes_email_key")) {
        mensagem.textContent = "Este e-mail já está cadastrado.";
    } else {
        mensagem.textContent = erro.message;
    }

    mensagem.style.color = "#ff6464";
}


async function excluirCliente(id) {

    // Confirma a exclusão antes de continuar
    const confirmar = confirm("Tem certeza que deseja excluir este cliente?");

    if (!confirmar) {
        return;
    }

    // Monta a URL filtrando pelo ID
    const url = new URL(CLIENTES_ENDPOINT);
    url.searchParams.set("id", `eq.${id}`);

    try {
        const resposta = await fetch(url, {
            method: "DELETE",
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`
            }
        });

        if (!resposta.ok) {
            throw new Error("Erro ao excluir cliente.");
        }

        mensagem.textContent = "Cliente excluído com sucesso!";
        mensagem.style.color = "#00e5ff";

        // Atualiza a tabela após excluir
        await carregarClientes();

    } catch (erro) {
        console.error("Erro ao excluir:", erro);

        mensagem.textContent = erro.message;
        mensagem.style.color = "#ff6464";
    }
}

function cancelarEdicao() {

    formulario.reset();

    campoId.value = "";

    tituloFormulario.textContent = "Cadastrar novo cliente";
    botaoSalvar.textContent = "Cadastrar cliente";
    botaoCancelar.hidden = true;
}

async function cadastrarCliente() {

    const novoCliente = {
        nome: campoNome.value.trim(),
        email: campoEmail.value.trim(),
        telefone: campoTelefone.value.trim() || null,
        empresa: campoEmpresa.value.trim() || null
    };

    try {
        const resposta = await fetch(CLIENTES_ENDPOINT, {
            method: "POST",
            headers: {
                apikey: SUPABASE_KEY,
                Authorization: `Bearer ${SUPABASE_KEY}`,
                "Content-Type": "application/json",
                Prefer: "return=representation"
            },
            body: JSON.stringify(novoCliente)
        });

        if (!resposta.ok) {
            const erroAPI = await resposta.json();
            throw new Error(erroAPI.message || "Erro ao cadastrar cliente.");
        }

        const clienteCadastrado = await resposta.json();

        console.log("Cliente cadastrado:", clienteCadastrado);

        mensagem.textContent = "Cliente cadastrado com sucesso!";
        mensagem.style.color = "#00e5ff";

        cancelarEdicao();

        await carregarClientes();

    } catch (erro) {
        console.error("Erro ao cadastrar:", erro);

        mensagem.textContent = erro.message;
        mensagem.style.color = "#ff6464";
    }
}

formulario.addEventListener("submit", function (evento) {

    evento.preventDefault();

    if (campoId.value) {
        atualizarCliente();
    } else {
        cadastrarCliente();
    }

});

botaoCancelar.addEventListener("click", cancelarEdicao);


carregarClientes();
