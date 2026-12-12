/**
 * Cidades do formulário de indicação: Fortaleza e Região Metropolitana próxima.
 * Bairros só onde há lista oficial confiável (Wikipédia, "Lista de bairros e divisões de ...");
 * nas demais cidades o bairro é digitado livremente.
 */
export const OTHER_OPTION = "Outro";

const fortaleza = [
  "Aerolândia", "Aeroporto", "Aldeota", "Alto da Balança", "Álvaro Weyne", "Amadeu Furtado", "Ancuri",
  "Antônio Bezerra", "Aracapé", "Autran Nunes", "Barra do Ceará", "Barroso", "Bela Vista", "Benfica",
  "Boa Vista", "Bom Futuro", "Bom Jardim", "Bonsucesso", "Cais do Porto", "Cajazeiras", "Cambeba",
  "Canindezinho", "Carlito Pamplona", "Centro", "Cidade 2000", "Cidade dos Funcionários", "Coaçu", "Cocó",
  "Conjunto Ceará I", "Conjunto Ceará II", "Conjunto Esperança", "Conjunto Palmeiras", "Couto Fernandes",
  "Cristo Redentor", "Curió", "Damas", "De Lourdes", "Demócrito Rocha", "Dias Macedo", "Dionísio Torres",
  "Dom Lustosa", "Edson Queiroz", "Ellery", "Engenheiro Luciano Cavalcante", "Farias Brito", "Fátima",
  "Floresta", "Genibaú", "Granja Lisboa", "Granja Portugal", "Guajeru", "Guararapes", "Henrique Jorge",
  "Itaoca", "Itaperi", "Jacarecanga", "Jangurussu", "Jardim América", "Jardim Cearense",
  "Jardim das Oliveiras", "Jardim Guanabara", "Jardim Iracema", "João XXIII", "Joaquim Távora",
  "Jóquei Clube", "José Bonifácio", "José de Alencar", "José Walter", "Lagoa Redonda", "Manuel Dias Branco",
  "Maraponga", "Meireles", "Messejana", "Mondubim", "Monte Castelo", "Montese", "Moura Brasil", "Mucuripe",
  "Novo Mondubim", "Olavo Oliveira", "Padre Andrade", "Panamericano", "Papicu", "Parangaba", "Parque Araxá",
  "Parque Dois Irmãos", "Parque Iracema", "Parque Manibura", "Parque Santa Maria", "Parque Santa Rosa",
  "Parque São José", "Parquelândia", "Parreão", "Passaré", "Paupina", "Pedras", "Pici", "Pirambu",
  "Planalto Ayrton Senna", "Praia de Iracema", "Praia do Futuro I", "Praia do Futuro II",
  "Presidente Kennedy", "Presidente Vargas", "Quintino Cunha", "Raquel de Queiroz", "Rodolfo Teófilo",
  "Sabiaguaba", "Salinas", "São Bento", "São Gerardo", "São João do Tauape", "Sapiranga / Coité",
  "Serrinha", "Siqueira", "Varjota", "Vicente Pinzon", "Vila Manoel Sátiro", "Vila Peri", "Vila União",
  "Vila Velha",
];

const caucaia = [
  "Açude", "Alto do Garrote", "Araticuba", "Barra Nova", "Bom Jesus", "Boqueirão da Arara", "Boqueirãozinho",
  "Cabatan", "Camará", "Campo Grande", "Camurupim", "Capuan", "Carrapicho", "Centro", "Cigana", "Cipó",
  "Conjunto Metropolitano", "Córrego do Alexandre", "Cumbuco", "Curicaca", "Garrote", "Genipabu", "Grilo",
  "Guagiru", "Icaraí", "Iparana", "Itambé", "Itapoã", "Jandaiguaba", "Japuara", "Jardim Icaraí", "Junco",
  "Lago Verde", "Lagoa do Banana", "Lagoa dos Porcos", "Mangabeira", "Mestre Antônio", "Nova Cigana",
  "Novo Pabussu", "Pabussu", "Pacheco", "Padre Júlio Maria", "Padre Romualdo", "Parque Leblon",
  "Parque Soledade", "Patrícia Gomes", "Pau Branco", "Paumirim", "Planalto Caucaia", "Porteiras", "Riachão",
  "Santa Edwiges", "Sobradinho", "Tabapuá", "Tabapuá Brasília", "Tabuba", "Toco", "Urucutuba",
];

const eusebio = [
  "Amador", "Autódromo", "Cararu", "Centro", "Cidade Alpha", "Coaçú", "Coité", "Encantada", "Guaribas",
  "Jabuti", "Lagoinha", "Mangabeira", "Novo Portugal", "Olho D'água", "Parque Hawaí", "Pires Façanha",
  "Precabura", "Santa Clara", "Santo Antônio", "Tamatanduba", "Terral", "Timbú", "Urucunema",
  "Vereda Tropical",
];

export const NEIGHBORHOODS_BY_CITY: Record<string, string[]> = {
  Fortaleza: fortaleza,
  Caucaia: caucaia,
  Eusébio: eusebio,
  Aquiraz: [],
  Itaitinga: [],
  Maracanaú: [],
  Maranguape: [],
  Pacatuba: [],
};

export const CITIES = Object.keys(NEIGHBORHOODS_BY_CITY);
