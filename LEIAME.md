# Planejamento Estratégico do Cafeicultor (Sebrae-SP, OS 189)

Site para preencher junto com o produtor, dentro da propriedade, e imprimir tudo no fim: o dossiê, o relatório do Sebrae, o **Plano de Ação do Produtor** e o **caderno de campo**.
Não precisa instalar nada e não precisa de internet para usar.

## 1. Como abrir o site

1. Abra a pasta `planejamento-cafe`.
2. Dê **dois cliques** no arquivo `index.html`. Ele abre no navegador (use o Chrome ou o Edge).
3. Na primeira vez, toque em **Carregar cliente de exemplo** para treinar. O "Sítio Boa Vista, Família Silva" já vem com todas as telas preenchidas. Tudo que se imprime dele sai com a marca d'água **EXEMPLO**.

## 2. Como preencher uma visita

1. Na tela inicial, toque em **Novo cliente em branco**.
2. Siga o menu da esquerda, da etapa 1 até a 13. No celular, o menu abre no botão **☰ Etapas**.
3. Em cada campo há uma frase de ajuda. O texto cinza dentro do campo é só um exemplo. O botão **💡 Ver exemplo** mostra outras ideias, e **Usar este exemplo** copia para o campo.
4. Tudo é salvo sozinho. Aparece "Salvo ✓" no canto da tela.
5. Se faltar algum dado, uma caixa rosa avisa, por exemplo: "Falta preencher o espaçamento do talhão T03".
6. As contas (plantas por hectare, produção, média da lavoura, bienalidade, aforamento) aparecem sozinhas.

As 13 etapas: 1 Cadastro e Pré-Dados · 2 Quem somos · 3 SWOT · 4 Parque cafeeiro · 5 Caderno de campo · 6 Cronograma · 7 Planejamento de safra · 8 Plano agronômico · 9 Metas SMART · 10 Indicadores · 11 Plano de ação 5W2H · 12 Relatório final do Sebrae · 13 Plano de Ação do Produtor.

Este programa **não trata de comercialização, custo de produção nem meio ambiente** (são outras consultorias). Por isso o site não tem campos de venda, e Matriz BCG, 5 Forças de Porter e Análise 360° aparecem no relatório como "Não aplicado, premissa do programa".

## 3. Como imprimir

Em todas as telas há três botões no alto:

- **Imprimir esta etapa**: só a tela em que você está.
- **Imprimir o dossiê completo**: abre uma lista com as etapas. Marque as que quer e toque em Imprimir. Dá para incluir a capa.
- **Imprimir em branco**: as mesmas tabelas só com linhas vazias, para anotar à mão no campo.

Na etapa 5 (Caderno de campo) há ainda **Imprimir em branco (30 linhas)** para deixar com o produtor.

Na janela de impressão do navegador:
- Para **salvar em PDF**, escolha "Salvar como PDF" no destino.
- Papel **A4**. Deixe **Margens: Padrão** e, se aparecer, **desligue "Cabeçalhos e rodapés"** do navegador (o site já coloca o seu).
- Use o **Chrome ou o Edge**. As telas largas saem em paisagem e o rodapé "página X de Y" aparece só nesses navegadores.

O arquivo `exemplo-dossie-completo.pdf` mostra como fica o dossiê do cliente de exemplo (19 páginas).

## 4. Backup (faça no fim de cada visita)

Os dados ficam **só no navegador deste aparelho**. Se limpar os dados do navegador ou trocar de aparelho, eles se perdem. Por isso:

- **Fazer o backup**: na tela inicial, toque em **Exportar backup**. Baixa um arquivo `backup-planejamento-cafe-AAAA-MM-DD.json` com todos os produtores. Guarde no Google Drive ou mande para o seu e-mail.
- **Restaurar**: na tela inicial, toque em **Importar backup** e escolha o arquivo `.json`. Os produtores do arquivo são juntados aos que já estão no aparelho.
- Para levar os dados de um aparelho para outro: exporte num e importe no outro.

## 5. Publicar no GitHub Pages (para usar no tablet)

Você só faz isto uma vez. Precisa de uma conta gratuita no GitHub.

1. Entre em **github.com** e faça login. Se não tiver conta, toque em **Sign up** e crie uma.
2. No canto de cima, à direita, clique no **+** e depois em **New repository**.
3. Em **Repository name** escreva `planejamento-cafe`. Deixe marcado **Public**. Clique em **Create repository**.
   *(Atenção: o site fica público, mas ele não tem dados de ninguém. Os dados dos produtores ficam só nos aparelhos.)*
4. Na tela seguinte, clique no link **uploading an existing file**.
5. Abra a pasta `planejamento-cafe` no computador, selecione **todos os arquivos** (index.html, estilo.css, config.js, calculos.js, dados-exemplo.js, app.js, impressao.js, nuvem.js, sw.js, manifest.json, icone.svg) e **arraste** para a página do GitHub.
6. Role a página até o fim e clique no botão verde **Commit changes**.
7. Clique na aba **Settings** (Configurações) do repositório.
8. No menu da esquerda, clique em **Pages**.
9. Em **Branch**, escolha **main** e deixe a pasta **/ (root)**. Clique em **Save**.
10. Espere uns 2 minutos e atualize a página. Aparece o endereço do site, parecido com `https://SEU-USUARIO.github.io/planejamento-cafe/`.
11. Abra esse endereço **no tablet**, em Chrome ou Safari.
12. **Para instalar como aplicativo**: no Chrome do tablet, toque nos três pontinhos e em **Instalar aplicativo** (ou **Adicionar à tela inicial**). Depois de aberto uma vez com internet, funciona também **sem internet**.

Lembrete: os dados do tablet e os do computador são separados. Use o backup para passar de um para o outro.

## 6. Banco de dados na nuvem (Supabase)

Sem esta parte, o site guarda tudo só no navegador do aparelho. Com ela, os produtores ficam guardados num banco online (e continuam também no aparelho, para funcionar sem sinal no sítio). O tablet e o notebook passam a ver os mesmos dados.

Você faz uma vez só:

1. Entre em **supabase.com**, clique em **Start your project** e crie a conta (plano gratuito).
2. Clique em **New project**. Dê o nome `planejamento-cafe`, escolha uma senha para o banco (anote), região **South America (São Paulo)** e clique em **Create new project**. Espere uns 2 minutos.
3. No menu da esquerda, clique em **SQL Editor**, depois em **New query**.
4. Abra o arquivo `supabase-setup.sql` desta pasta, copie tudo, cole na janela e clique em **Run**. Deve aparecer "Success".
5. No menu da esquerda, clique em **Authentication** e depois em **Users**. Clique em **Add user** > **Create new user**. No campo e-mail escreva o seu usuário seguido de `@usuarios.planejamento-cafe.app` (exemplo: `paulo@usuarios.planejamento-cafe.app`), escolha uma senha, marque **Auto Confirm User** e clique em **Create user**. No site você digita só `paulo` e a senha. Não é um e-mail de verdade e não recebe nada.
6. Ainda em **Authentication**, abra **Sign In / Providers** (ou **Settings**) e **desligue** a opção **Allow new users to sign up**. Assim ninguém mais cria conta.
7. No menu da esquerda, clique em **Project Settings** (a engrenagem) e depois em **API**. Copie dois valores: **Project URL** e a chave **anon public**.
8. Abra o arquivo `config.js` desta pasta no Bloco de Notas e cole os dois valores entre as aspas, assim:
   `url: 'https://abcdxyz.supabase.co'` e `chave: 'eyJhbGciOi...'`. Salve.
9. Abra o site. Agora ele pede o e-mail e a senha do passo 5. Depois de entrar, a tela inicial mostra "☁ Conectado" e quantas alterações esperam envio.
10. Se você publicou no GitHub, envie de novo o arquivo `config.js` (passos 4 a 6 da seção 5).

Como funciona no dia a dia:
- Cada alteração é salva no aparelho na hora e enviada à nuvem poucos segundos depois ("Salvo na nuvem ☁ ✓"). Sem internet, o site guarda e envia quando a conexão voltar (ou toque em **Sincronizar agora**).
- Se o mesmo produtor foi mudado em dois aparelhos, vale a alteração mais recente.
- **Sair** apaga os dados daquele aparelho (eles continuam na nuvem). Use quando emprestar o tablet.
- A chave `anon public` pode ficar no site: ela só funciona junto com o seu login, e cada usuário só vê os próprios produtores.
- O Supabase tem uma cópia diária automática no plano gratuito por pouco tempo; continue fazendo o **Exportar backup** de vez em quando.
- Os dados dos produtores (nome, CPF, telefone) ficam num servidor de terceiros. Se o Sebrae-SP exigir outro local, o mesmo site pode apontar para a sua VPS.

## 7. Mudar o site

Abra o Claude Code nesta pasta e escreva do jeito que falaria com uma pessoa, por exemplo: "deixe a letra maior" ou "inclua mais um exemplo no SWOT".
Se você publicou no GitHub, depois de qualquer mudança envie os arquivos de novo (passos 4 a 6).

## Arquivos da pasta

| Arquivo | Para que serve |
| --- | --- |
| `index.html` | A página que você abre |
| `estilo.css` | Cores, letras e o visual da impressão |
| `app.js` | As telas, o salvamento, os clientes e o backup |
| `impressao.js` | As folhas impressas (dossiê, em branco, plano do produtor) |
| `calculos.js` | As contas |
| `config.js`, `nuvem.js`, `supabase-setup.sql` | Ligação com o banco de dados na nuvem (seção 6) |
| `dados-exemplo.js` | Listas padrão, exemplos 💡 e o cliente "Sítio Boa Vista" |
| `manifest.json`, `sw.js`, `icone.svg` | Instalar no tablet e funcionar sem internet |
| `teste-numeros.js` | Conferência das contas (opcional: `node teste-numeros.js`) |
| `exemplo-dossie-completo.pdf` | O dossiê do cliente de exemplo, como fica impresso |

## Acesso dos produtores

Cada produtor entra com o usuário e a senha dele. Ele vê e preenche só o próprio plano; o Relatório do Sebrae não aparece para ele e você continua vendo todos.

1. No Supabase, em **Authentication > Users > Add user**, crie cada usuário como `nome@usuarios.planejamento-cafe.app`, escolha a senha e marque **Auto Confirm User**.
2. Rode o arquivo `supabase-produtores.sql` no **SQL Editor**. A última tabela mostra quem ficou ligado a qual propriedade.

Cuidado: você e o produtor gravam o plano inteiro. Antes de mexer no plano de alguém, toque em **Sincronizar agora**, e evite editar os dois ao mesmo tempo.
