# language: pt
Funcionalidade: Quem cria a indicação também pode avaliá-la
  Como membra que cadastrou uma indicação
  Quero poder dar estrelas e recomendar a minha própria indicação
  Para registrar minha opinião como qualquer outra pessoa do clube

  Contexto:
    Dado que estou autenticada como membra do clube
    E eu sou autora da indicação "Marcenaria Zezuza"

  Cenário: Autora vê o formulário de avaliação na própria indicação
    Quando eu acesso a página da indicação "Marcenaria Zezuza"
    Então o formulário "Avaliar" é exibido, do mesmo jeito que para qualquer outra pessoa

  Cenário: Autora envia uma avaliação para a própria indicação
    Quando eu escolho 5 estrelas
    E eu marco "Recomendo"
    E eu envio o formulário de avaliação
    Então a avaliação é salva com sucesso
    E a média de estrelas e o total de avaliações da indicação passam a considerar essa avaliação

  Cenário: Autora atualiza a própria avaliação
    Dado que eu já avaliei a indicação "Marcenaria Zezuza" com 5 estrelas
    Quando eu altero a nota para 3 estrelas e envio o formulário novamente
    Então a avaliação existente é atualizada, sem criar uma segunda avaliação minha

  Cenário: Cada pessoa continua podendo avaliar a mesma indicação só uma vez
    Dado que eu já avaliei a indicação "Marcenaria Zezuza"
    Quando eu envio o formulário de avaliação novamente
    Então minha avaliação anterior é substituída, não duplicada
