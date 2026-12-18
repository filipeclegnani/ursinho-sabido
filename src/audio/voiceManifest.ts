export interface VoiceEntry {
  id: string;
  text: string;
  style?: string;
}

export const VOICE_ENTRIES: VoiceEntry[] = [
  // Hub & Global
  {
    id: 'hub_welcome',
    text: 'Oi! Que bom que você veio brincar! Eu sou o Ursinho Bento! Onde você quer ir hoje?',
  },
  {
    id: 'hub_welcome_back',
    text: 'Que legal! Onde vamos brincar agora?',
  },
  {
    id: 'hub_repeat',
    text: 'Toque em qualquer cantinho do parque para a gente brincar juntos!',
  },
  {
    id: 'hub_hint',
    text: 'Olha quantos lugares divertidos! Toque na Casa da Árvore, na Horta, no Palquinho ou onde você quiser!',
  },
  { id: 'scenery_cloud', text: 'Fofinha! A nuvem está passeando no céu!' },
  { id: 'scenery_sun', text: 'Bom dia, sol quentinho!' },
  { id: 'scenery_flower', text: 'Que cheirinho bom de florzinha!' },
  { id: 'scenery_tree', text: 'As folhinhas estão balançando no vento!' },
  { id: 'scenery_bird', text: 'Piu, piu! O passarinho veio cantar com a gente!' },
  { id: 'scenery_pond', text: 'Splash! A aguinha está fresquinha!' },

  // Praise & Gentle Retry
  { id: 'praise_1', text: 'Muito bem! Você conseguiu!' },
  { id: 'praise_2', text: 'Eba! Parabéns, meu amigo!' },
  { id: 'praise_3', text: 'Isso mesmo! Você é muito esperto!' },
  { id: 'praise_4', text: 'Que demais! Adorei!' },
  { id: 'praise_5', text: 'Maravilha! Vamos continuar brincando!' },
  { id: 'retry_gentle_1', text: 'Quase lá! Vamos tentar de novo juntos?' },
  { id: 'retry_gentle_2', text: 'Tudo bem! Que tal tentar outro jeitinho?' },

  // Numbers 1 to 5
  { id: 'num_1', text: 'Um!' },
  { id: 'num_2', text: 'Dois!' },
  { id: 'num_3', text: 'Três!' },
  { id: 'num_4', text: 'Quatro!' },
  { id: 'num_5', text: 'Cinco!' },

  // Area 1: Casa da Árvore
  {
    id: 'area_treehouse_welcome',
    text: 'Bem-vindo à Casa da Árvore! Toque em um desenho para começar!',
  },
  {
    id: 'g11_intro',
    text: 'Eba! Vamos montar os blocos! Arraste cada pecinha para o seu buraquinho.',
  },
  {
    id: 'g11_repeat',
    text: 'Segure uma pecinha colorida e leve até o buraquinho igual a ela!',
  },
  {
    id: 'g11_hint',
    text: 'Olha a pecinha brilhando! Arraste ela até o buraquinho parecido!',
  },
  { id: 'g11_shape_circle', text: 'Você achou o círculo!' },
  { id: 'g11_shape_square', text: 'Você achou o quadrado!' },
  { id: 'g11_shape_triangle', text: 'Você achou o triângulo!' },
  { id: 'g11_shape_star', text: 'Você achou a estrela!' },
  { id: 'g11_shape_circle_red', text: 'Você achou o círculo vermelho!' },
  { id: 'g11_shape_square_blue', text: 'Você achou o quadrado azul!' },
  { id: 'g11_shape_triangle_yellow', text: 'Você achou o triângulo amarelo!' },
  { id: 'g11_shape_star_green', text: 'Você achou a estrela verde!' },
  {
    id: 'g11_wrong',
    text: 'Ops! Esse buraquinho tem outro formato. Vamos procurar o igual?',
  },

  {
    id: 'g12_intro_yellow_duck',
    text: 'Que desenho branquinho! Vamos pintar? Toque na tinta amarela para pintar o patinho!',
  },
  {
    id: 'g12_intro_red_car',
    text: 'Olha o carrinho sem cor! Toque na tinta vermelha para pintar o carrinho!',
  },
  {
    id: 'g12_intro_blue_ball',
    text: 'Que bola branquinha! Toque na tinta azul para pintar a bola!',
  },
  {
    id: 'g12_intro_green_tree',
    text: 'Vamos colorir a árvore? Toque na tinta verde!',
  },
  {
    id: 'g12_intro_pink_flower',
    text: 'Que florzinha linda! Toque na tinta rosa para pintar a flor!',
  },
  {
    id: 'g12_wrong_yellow',
    text: 'Essa é a tinta amarela! Vamos procurar a outra cor que eu pedi?',
  },
  {
    id: 'g12_wrong_red',
    text: 'Essa é a tinta vermelha! Vamos procurar a cor certinha?',
  },
  {
    id: 'g12_wrong_blue',
    text: 'Essa é a tinta azul! Vamos procurar a cor que eu pedi?',
  },
  {
    id: 'g12_wrong_green',
    text: 'Essa é a tinta verde! Vamos achar a outra tinta?',
  },
  {
    id: 'g12_wrong_pink',
    text: 'Essa é a tinta rosa! Vamos procurar a cor certa?',
  },
  { id: 'g12_success', text: 'Que pintura linda! Ficou muito colorido!' },

  {
    id: 'g13_ask_big_elephant',
    text: 'Olha esses dois elefantes! Toque no elefante grande!',
  },
  {
    id: 'g13_ask_small_elephant',
    text: 'Olha esses dois elefantes! Agora toque no elefante pequeno!',
  },
  {
    id: 'g13_ask_big_ball',
    text: 'Veja essas duas bolas! Toque na bola grande!',
  },
  {
    id: 'g13_ask_small_ball',
    text: 'Veja essas duas bolas! Toque na bola pequena!',
  },
  {
    id: 'g13_ask_big_duck',
    text: 'Olha os dois patinhos! Toque no patinho grande!',
  },
  {
    id: 'g13_ask_small_duck',
    text: 'Olha os dois patinhos! Toque no patinho pequeno!',
  },
  { id: 'g13_ok_big', text: 'Muito bem! Esse é o grande!' },
  { id: 'g13_ok_small', text: 'Isso mesmo! Esse é o pequeno!' },
  {
    id: 'g13_wrong_need_big',
    text: 'Esse é o pequeno! Vamos tocar no bem grandão?',
  },
  {
    id: 'g13_wrong_need_small',
    text: 'Esse é o grande! Vamos tocar no pequenininho?',
  },

  // Area 2: Cozinha / Piquenique
  {
    id: 'area_kitchen_welcome',
    text: 'Que cheirinho bom no Piquenique! Escolha uma brincadeira!',
  },
  { id: 'g21_in_box', text: 'Vamos arrumar? Coloque a bola dentro da caixa!' },
  {
    id: 'g21_out_box',
    text: 'Agora tire o ursinho de dentro! Coloque ele fora da caixa!',
  },
  {
    id: 'g21_on_table',
    text: 'Olha o carrinho! Coloque o carrinho em cima da mesa!',
  },
  {
    id: 'g21_under_table',
    text: 'Vamos brincar de esconder? Coloque o gatinho embaixo da mesa!',
  },
  { id: 'g21_ok_in', text: 'Isso! A bola está dentro da caixa!' },
  { id: 'g21_ok_out', text: 'Muito bem! Agora ele está fora da caixa!' },
  { id: 'g21_ok_on', text: 'Parabéns! O carrinho está em cima da mesa!' },
  { id: 'g21_ok_under', text: 'Achou! O gatinho está embaixo da mesa!' },
  {
    id: 'g21_hint',
    text: 'Arraste o brinquedo para o lugarzinho que está piscando!',
  },

  {
    id: 'g22_fill_intro',
    text: 'Que sede! Arraste a jarra até em cima do copo para encher com água!',
  },
  { id: 'g22_fill_done', text: 'Glub, glub! Agora o copo está bem cheio!' },
  {
    id: 'g22_compare_full',
    text: 'Olha os dois copos! Toque no copo que está cheio!',
  },
  {
    id: 'g22_compare_empty',
    text: 'Olha os dois copos! Agora toque no copo que está vazio!',
  },
  { id: 'g22_ok_full', text: 'Muito bem! Esse copo está cheinho!' },
  { id: 'g22_ok_empty', text: 'Isso! Esse copo está vazio!' },
  {
    id: 'g22_wrong_full',
    text: 'Esse está vazio! Toque no copo cheio de água!',
  },
  {
    id: 'g22_wrong_empty',
    text: 'Esse está cheio! Toque no copo que está vazio!',
  },

  {
    id: 'g23_diff_intro',
    text: 'Um desses não é igual aos outros. Toque no que é diferente!',
  },
  {
    id: 'g23_same_intro',
    text: 'Agora olhe bem! Toque nos dois que são iguais!',
  },
  { id: 'g23_ok_diff', text: 'Acertou! Esse aqui é diferente dos outros!' },
  { id: 'g23_ok_same_one', text: 'Boa! Falta só mais um igualzinho a esse!' },
  { id: 'g23_ok_same_done', text: 'Perfeito! Você achou os dois iguais!' },
  {
    id: 'g23_wrong_diff',
    text: 'Olha só, tem outro igual a esse! Procure o que é diferente!',
  },
  {
    id: 'g23_wrong_same',
    text: 'Esse é o diferente! Vamos tocar nos dois que são iguais?',
  },

  {
    id: 'g24_ask_more',
    text: 'Qual prato tem mais biscoitos? Toque nele!',
  },
  {
    id: 'g24_ask_less',
    text: 'Qual prato tem menos morangos? Toque nele!',
  },
  { id: 'g24_ok_more', text: 'Isso! Tem muito mais aqui!' },
  { id: 'g24_ok_less', text: 'Muito bem! Esse prato tem menos!' },
  {
    id: 'g24_wrong_more',
    text: 'Esse tem pouquinho! Vamos tocar no que tem um montão?',
  },
  {
    id: 'g24_wrong_less',
    text: 'Esse tem muitos! Vamos tocar no que tem bem pouquinho?',
  },

  // Area 3: Baú de Brinquedos
  {
    id: 'area_toybox_welcome',
    text: 'Chegamos ao Baú de Brinquedos! O que vamos organizar hoje?',
  },
  {
    id: 'g31_intro_cat',
    text: 'Hora de guardar! Coloque as frutas na cesta da maçã e os brinquedos na cesta da bola!',
  },
  {
    id: 'g31_intro_color',
    text: 'Vamos separar por cor? Coloque os objetos azuis na cesta azul e os vermelhos na cesta vermelha!',
  },
  {
    id: 'g31_wrong_toy',
    text: 'Opa! Esse é um brinquedo! Ele vai na cesta da bola!',
  },
  {
    id: 'g31_wrong_fruit',
    text: 'Opa! Essa é uma frutinha! Ela vai na cesta da maçã!',
  },
  {
    id: 'g31_wrong_color',
    text: 'Quase lá! Olhe a cor da cesta e tente na outra!',
  },
  { id: 'g31_item_ok', text: 'Muito bem! Guardado no lugar certinho!' },

  {
    id: 'g32_intro',
    text: 'Vamos montar a torre! Comece pela argola maior e vá até a menor!',
  },
  { id: 'g32_wrong', text: 'Vamos tentar uma argola maior primeiro!' },
  { id: 'g32_ok_step', text: 'Isso! Agora qual é a maior que sobrou?' },
  { id: 'g32_done', text: 'Uau! Que torre linda de argolas!' },

  // Area 4: Horta / Fazenda
  {
    id: 'area_farm_welcome',
    text: 'Que dia lindo na Horta e Fazenda! Vamos contar e brincar?',
  },
  {
    id: 'g41_monkey_2',
    text: 'O macaquinho está com fome! Ele quer duas bananas. Vamos contar juntos?',
  },
  {
    id: 'g41_monkey_3',
    text: 'O macaquinho está com fome! Ele quer três bananas. Vamos contar juntos?',
  },
  {
    id: 'g41_rabbit_4',
    text: 'O coelhinho está com fome! Ele quer quatro cenouras. Vamos contar juntos?',
  },
  {
    id: 'g41_dog_5',
    text: 'O cachorrinho está com fome! Ele quer cinco biscoitos. Vamos contar juntos?',
  },
  {
    id: 'g41_rabbit_1',
    text: 'O coelhinho quer só uma cenoura bem gostosa! Vamos dar pra ele?',
  },
  {
    id: 'g41_eat_thanks',
    text: 'Nhac, nhac, nhac! Delícia! Muito obrigado!',
  },
  { id: 'g41_hint', text: 'Arraste a comidinha do cesto até o prato!' },

  {
    id: 'g42_intro',
    text: 'Olha quantas bolhas de sabão! Vamos estourar todas contando juntos?',
  },
  { id: 'g42_done_1', text: 'Você estourou uma bolha!' },
  { id: 'g42_done_2', text: 'Você estourou duas bolhas!' },
  { id: 'g42_done_3', text: 'Você estourou três bolhas!' },
  { id: 'g42_done_4', text: 'Você estourou quatro bolhas!' },
  { id: 'g42_done_5', text: 'Você estourou cinco bolhas! Que legal!' },

  // Area 5: Casinha do Guia
  {
    id: 'area_house_welcome',
    text: 'Entra na minha casinha! Aqui a gente cuida do corpo, da rotina e dos sentimentos!',
  },
  {
    id: 'g51_bath_intro',
    text: 'Nossa, que sujeira de lama! Passe a esponja com sabão em todo o meu corpinho para deixar tudo limpinho!',
  },
  {
    id: 'g51_bath_rinse',
    text: 'Quanta espuminha! Agora o chuveirinho vai enxaguar tudo!',
  },
  { id: 'g51_bath_done', text: 'Que delícia! Estou limpinho e cheiroso!' },
  {
    id: 'g51_teeth_intro',
    text: 'Depois do lanche, vamos escovar os dentes? Passe a escovinha nos dentinhos!',
  },
  { id: 'g51_teeth_done', text: 'Sorriso brilhante! Dentes bem limpinhos!' },

  {
    id: 'g52_night_intro',
    text: 'Agora está de noite e o ursinho está com sono! Vamos colocar ele na cama?',
  },
  {
    id: 'g52_day_intro',
    text: 'O sol acordou! É hora de levantar e ir brincar!',
  },
  {
    id: 'g52_toggle_hint',
    text: 'Toque no Sol ou na Lua na janela para mudar o dia e a noite!',
  },
  { id: 'g52_night_ok', text: 'Boa noite! Bons sonhos na caminha quentinha!' },
  { id: 'g52_day_ok', text: 'Bom dia! Vamos brincar lá fora no solzinho!' },

  {
    id: 'g53_intro',
    text: 'Vamos nos vestir para passear? Arraste as roupinhas para mim!',
  },
  { id: 'g53_shirt', text: 'Que camiseta bonita!' },
  { id: 'g53_shorts', text: 'Muito bem! Esse shortinho ficou ótimo!' },
  { id: 'g53_shoes', text: 'Sapatinhos prontos para correr!' },
  { id: 'g53_hat', text: 'Eba! Meu chapéu favorito!' },
  {
    id: 'g53_done',
    text: 'Estou prontinho para passear! Como eu fiquei bonito!',
  },

  {
    id: 'g54_sad_icecream',
    text: 'Oh não, o sorvete do gatinho caiu no chão! Como ele está se sentindo? Toque no rostinho!',
  },
  {
    id: 'g54_happy_gift',
    text: 'O cachorrinho ganhou um presente bem grande! Como ele está se sentindo? Toque no rostinho!',
  },
  {
    id: 'g54_angry_toe',
    text: 'Ai! O macaquinho tropeçou e derrubou os blocos! Como ele ficou? Toque no rostinho!',
  },
  {
    id: 'g54_ok_sad',
    text: 'Isso mesmo! Ele ficou triste porque queria o sorvete. Um abraço ajuda muito!',
  },
  {
    id: 'g54_ok_happy',
    text: 'Acertou! Ele ficou muito feliz com o presente!',
  },
  {
    id: 'g54_ok_angry',
    text: 'Verdade! Ele ficou um pouco bravo na hora, mas respirar fundo ajuda a acalmar!',
  },
  {
    id: 'g54_wrong',
    text: 'Olha bem para a carinha dele na cena! Vamos tentar outro rostinho?',
  },

  // Area 6: Coreto / Roda de Histórias
  {
    id: 'area_stories_welcome',
    text: 'Bem-vindo ao Coreto das Histórias! Vamos ouvir sons e montar historinhas?',
  },
  {
    id: 'g61_intro',
    text: 'Bem-vindo à fazendinha! Toque nos bichinhos e veículos para ouvir o som que eles fazem!',
  },
  { id: 'g62_intro', text: 'Escuta bem... quem faz esse som?' },
  { id: 'sound_cow', text: 'Muuuu! É a vaca!' },
  { id: 'sound_dog', text: 'Au, au, au! É o cachorro!' },
  { id: 'sound_cat', text: 'Miau! É o gato!' },
  { id: 'sound_duck', text: 'Quá, quá, quá! É o pato!' },
  { id: 'sound_sheep', text: 'Mééé! É a ovelha!' },
  { id: 'sound_car', text: 'Bi-bi! Vruuum! É o carro!' },
  { id: 'sound_train', text: 'Piuííí! Tchu-tchu! É o trem!' },
  { id: 'sound_plane', text: 'Zuuuuum! É o avião!' },
  { id: 'raw_cow', text: 'Muuuu!' },
  { id: 'raw_dog', text: 'Au, au, au!' },
  { id: 'raw_cat', text: 'Miau!' },
  { id: 'raw_duck', text: 'Quá, quá, quá!' },
  { id: 'raw_sheep', text: 'Mééé!' },
  { id: 'raw_car', text: 'Bi-bi! Vruuum!' },
  { id: 'raw_train', text: 'Piuííí! Tchu-tchu!' },
  { id: 'raw_plane', text: 'Zuuuuum!' },
  { id: 'g62_ok_cow', text: 'Isso mesmo! É a vaca!' },
  { id: 'g62_ok_dog', text: 'Isso mesmo! É o cachorro!' },
  { id: 'g62_ok_cat', text: 'Isso mesmo! É o gato!' },
  { id: 'g62_ok_duck', text: 'Isso mesmo! É o pato!' },
  { id: 'g62_ok_sheep', text: 'Isso mesmo! É a ovelha!' },
  { id: 'g62_ok_car', text: 'Isso mesmo! É o carro!' },
  { id: 'g62_ok_train', text: 'Isso mesmo! É o trem!' },
  { id: 'g62_ok_plane', text: 'Isso mesmo! É o avião!' },
  { id: 'g62_wrong', text: 'Escuta o som mais uma vez e veja quem faz ele!' },

  {
    id: 'g63_intro',
    text: 'Vamos contar uma história! O que acontece primeiro? E depois? Arraste os quadrinhos na ordem!',
  },
  {
    id: 'g63_wrong',
    text: 'Hum, acho que outra coisa acontece antes disso! Vamos tentar outro quadrinho?',
  },
  {
    id: 'g63_story_chick',
    text: 'Primeiro tinha um ovinho... depois o pintinho nasceu... e cresceu e virou uma galinha!',
  },
  {
    id: 'g63_story_flower',
    text: 'Primeiro plantamos uma sementinha... depois nasceu um brotinho verde... e cresceu uma linda flor!',
  },
  {
    id: 'g63_story_butterfly',
    text: 'Primeiro era uma lagartinha... depois ela dormiu no casulo... e virou uma linda borboleta!',
  },

  // Area 7: Palquinho da Música
  {
    id: 'area_music_welcome',
    text: 'Chegamos ao Palquinho da Música! Vamos tocar e dançar?',
  },
  {
    id: 'g71_intro',
    text: 'É hora da música! Toque nas barrinhas do xilofone e nos instrumentos para fazer um som bem legal!',
  },
  { id: 'g71_low', text: 'Esse é um som bem grave e grossinho!' },
  { id: 'g71_high', text: 'Esse é um som agudo e fininho!' },

  {
    id: 'g72_intro_speed',
    text: 'Toque na tartaruga para a música ficar bem devagar, ou no coelho para ficar bem rápida!',
  },
  {
    id: 'g72_intro_vol',
    text: 'Toque no ratinho para o som ficar baixinho, ou no leão para o som ficar bem forte!',
  },
  { id: 'g72_turtle', text: 'Olha a tartaruga! Música bem devagarinho!' },
  { id: 'g72_rabbit', text: 'Olha o coelho! Música bem rapidinha!' },
  { id: 'g72_mouse', text: 'Psiu! O ratinho deixou a música bem baixinha!' },
  { id: 'g72_lion', text: 'Uau! O leão deixou a música bem forte!' },
];

export type VoiceId = (typeof VOICE_ENTRIES)[number]['id'];
