/* Ligação com o banco de dados na nuvem (Supabase).
   Deixe url e chave vazias para usar só o navegador do aparelho.
   A chave abaixo é a "anon public": pode ficar aqui, o acesso aos dados exige login (com semLogin: false e o SQL supabase-fechar-acesso.sql aplicado). */
window.SUPABASE_CONFIG = {
  semLogin: false,  // false = exige login (recomendado). true = sem login: qualquer pessoa com o endereço mexe nos dados.
  url: 'https://qwkfqaczjfswliqbqeib.supabase.co',
  chave: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InF3a2ZxYWN6amZzd2xpcWJxZWliIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTYyMDM3MTMsImV4cCI6MjExMTc3OTcxM30.VM88MsoRoFBOFNhFc9MDb30CRftnzdLEXpS5wwOSU8E'
};
