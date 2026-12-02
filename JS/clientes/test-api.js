import {
    SUPABASE_KEY,
    CLIENTES_ENDPOINT
} from "./config.js";

const url = new URL(CLIENTES_ENDPOINT);

url.searchParams.set("id", "eq.2");

const resposta = await fetch(url,{
    method: "DELETE",

    headers: {
        "apikey": SUPABASE_KEY,
        "Authorization": `Bearer ${SUPABASE_KEY}`,
        "Prefer": "return=representation"
    }
});

const texto = await resposta.text();

if(texto){
    const dados = JSON.parse(texto);
    console.table(dados);
}else{
    console.log("A API retornou uma resposta sem conteudo")
}