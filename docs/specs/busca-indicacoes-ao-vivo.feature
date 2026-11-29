# language: pt
Funcionalidade: Busca ao vivo na listagem de indicações
  Como membra do clube
  Quero ver os resultados da busca por indicações enquanto digito
  Para encontrar o que eu procuro sem esperar a página recarregar

  Contexto:
    Dado que estou autenticada como membra do clube
    E estou na página "/indicacoes"

  Cenário: Resultados aparecem enquanto digito, sem recarregar a página
    Dado que existe uma indicação com título "Marcenaria Zezuza"
    Quando eu digito "marcenaria" no campo de busca
    Então a lista de cards passa a mostrar só indicações que combinam com "marcenaria"
    E nenhuma navegação de página inteira é disparada

  Cenário: Busca sem resultados mostra o estado vazio
    Quando eu digito um termo que não corresponde a nenhuma indicação
    Então nenhum card é exibido
    E a mensagem "Nenhuma indicação encontrada com esses filtros." é exibida

  Cenário: Busca considera título, descrição e comentários
    Dado que existe uma indicação cuja descrição contém a palavra "planejados"
    Quando eu digito "planejados" no campo de busca
    Então essa indicação aparece nos resultados, mesmo sem o termo estar no título

  Cenário: Busca combina com o filtro de categoria já selecionado
    Dado que selecionei a categoria "Outros"
    Quando eu digito "marcenaria" no campo de busca
    Então só aparecem indicações da categoria "Outros" que também combinam com "marcenaria"

  Cenário: A URL reflete os filtros atuais, sem navegar
    Quando eu digito "marcenaria" no campo de busca
    Então a URL passa a conter o parâmetro "busca=marcenaria"
    E recarregar a página nesse endereço mostra os mesmos resultados filtrados

  Cenário: Limpar o campo de busca volta a mostrar todas as indicações
    Dado que o campo de busca contém "marcenaria"
    Quando eu apago o conteúdo do campo de busca
    Então todas as indicações voltam a ser exibidas, respeitando os demais filtros
