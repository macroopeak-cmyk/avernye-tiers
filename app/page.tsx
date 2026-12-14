"use client"

import { useState, useEffect, KeyboardEvent, ReactNode, ComponentType } from "react"
import { INITIAL_PLAYERS, calculatePlayerPoints, getPlayerTitle, getTierPoints, normalizeTierEntry, RankedPlayer, Player } from "@/lib/tiers-data"
import { getTitleInfo } from "@/components/mc-ui"
import { RankingTable } from "@/components/ranking-table"
import KitTier from "@/components/kit-tier"
import { PlayerModal } from "@/components/player-modal"
import { getModeIcon } from "@/lib/mode-icons"
import {
  Info, X, Search, Home as HomeIcon, Trophy, Gamepad2, ChevronDown, ExternalLink,
  Server, Calendar, ArrowRight, Check, Copy, Plus, ChevronsUp, ChevronUp, Gem
} from "lucide-react"

// Полные переводы для всех языков
const translations: Record<string, Record<string, string>> = {
  English: {
    home: "Home",
    rankings: "Rankings",
    discords: "Discords",
    serverIp: "Server IP",
    events: "Events",
    searchPlaceholder: "Search player...",
    information: "Information",
    heroTitle: "The Minecraft PvP Tier List",
    heroDesc: "IncTiers is a Minecraft PvP tier list. Players are tested in eight gamemodes, placed in tiers from Tier 1 to Tier 5, and ranked on one overall leaderboard.",
    viewRankings: "View rankings",
    getTierTested: "Get tier tested",
    topPlayers: "TOP PLAYERS",
    fullLeaderboard: "Full leaderboard",
    online: "Online",
    gamemodes: "Gamemodes",
    getTierTestedTitle: "Get tier tested",
    getTierTestedDesc: "Tier tests happen in-game on Incorrect.play.ski. Queue for a gamemode, fight one of our testers and get your tier.",
    tiersAndPoints: "Tiers and points",
    tiersAndPointsDesc: "Each gamemode ranks players in five tiers, split into High and Low. Your tiers earn points, and points decide your place on the overall leaderboard.",
    titles: "Titles",
    titlesDesc: "Your title follows your total points across every gamemode.",
    upcomingEvents: "Upcoming events",
    allEvents: "All events",
    serverAddress: "SERVER ADDRESS",
    javaEdition: "JAVA EDITION",
    bedrockEdition: "BEDROCK EDITION",
    copied: "Copied!",
    copyIp: "Copy Server IP",
    overallTitle: "Overall Minecraft PvP Rankings",
    playersRanked: "players ranked by points across 8 gamemodes",
    tierRange: "Ranked players, from HT1 to LT5",
    serverIpLabel: "SERVER IP",
    playersOnline: "players online",
    offline: "Offline",
    ltmTitle: "Limited-Time Modes",
    ltmComing: "Limited-Time Modes are coming!",
    ltmDesc: "We're working on implementing LTMs, which will include team-based leaderboards for various kit events - however, a few other things will take priority :)",
    learnMore: "Learn more",
    pts: "pts",
    pointsWord: "points",
    under: "Under",
    explore: "Explore",
    guides: "Guides",
    footerDesc: "The Minecraft PvP tier list. Rankings, tier tests and events for Java and Bedrock players.",
    step1Pre: "Join",
    step1Post: "on Java (1.21 - 26.3) or Bedrock.",
    step2Pre: "Type",
    step2Post: "and choose the gamemode you want to be tested in.",
    step3: "Pick your region to join that gamemode's testing queue.",
    step4: "When a tester in your region is free, you're moved to a private arena with the official kit.",
    step5: "Fight your tester. Your new tier is added to your profile after the test.",
    faqTitle: "Frequently asked questions",
    faqDesc: "Quick answers about tiers, tier tests, points and the server.",
    faq1q: "What is IncTiers?",
    faq1a: "IncTiers is a Minecraft PvP tier list. It ranks players in eight gamemodes (Vanilla/Crystal PvP, UHC, Pot, NethOP, SMP, Sword, Axe and Mace) from High Tier 1 to Low Tier 5, and combines those tiers into one overall leaderboard.",
    faq2q: "What do HT1, LT1 and the other tiers mean?",
    faq2a: "Each gamemode has five tiers, and Tier 1 is the best. Every tier is split into High (HT) and Low (LT), so HT1 is the highest rank a player can hold and LT5 the lowest. The full order is HT1, LT1, HT2, LT2 and so on down to LT5.",
    faq3q: "How do I get tier tested?",
    faq3a: "Join the server, type /tiertest, choose a gamemode and your region, then fight a tester in a private arena. Your new tier is added to your profile after the test.",
    faq4q: "How is the overall leaderboard calculated?",
    faq4a: "Every tier is worth points (HT1 = 60, LT1 = 45, HT2 = 30 ... LT5 = 1). Points from all gamemodes are added up and decide your place on the overall leaderboard.",
    faq5q: "What are titles like Combat Master?",
    faq5a: "Titles follow your total points across every gamemode, from Rookie (under 10 points) up to Combat Grandmaster (400+ points).",
    faq6q: "What does a retired tier mean?",
    faq6a: "A retired tier means the player no longer competes in that gamemode. The tier stays on their profile but is marked as retired.",
    faq7q: "How do I look up a player's tiers?",
    faq7a: "Type the exact username into the search box at the top of the page and press Enter to open the player's profile.",
    faq8q: "What is the IncTiers server IP?",
    faq8a: "The server IP is Incorrect.play.ski. It works on Java (1.21 - 26.3) and Bedrock.",
    faq9q: "Does IncTiers run events?",
    faq9a: "Yes. Check the Events page for upcoming tournaments, ladder nights and team clashes.",
    sipEyebrow: "MINECRAFT SERVER",
    sipTitle: "IncTiers Server IP",
    sipDesc1: "The IncTiers Minecraft server IP is ",
    sipDesc2: ". Java players can join on any version from 1.21 - 26.3, and Bedrock players can join on port 19132.",
    sipStatus: "SERVER STATUS",
    sipTierTests: "TIER TESTS",
    sipPort: "Port",
    sipHowTo: "How to join the IncTiers server",
    sipJ1: "Open Minecraft: Java Edition (any version from 1.21 - 26.3).",
    sipJ2: "Click Multiplayer, then Add Server.",
    sipJ3a: "Enter ",
    sipJ3b: " as the Server Address and click Done.",
    sipJ4: "Select IncTiers in the server list and click Join Server.",
    sipB1: "Open Minecraft: Bedrock Edition and go to Play, then Servers.",
    sipB2: "Scroll down and tap Add Server.",
    sipB3a: "Enter ",
    sipB3b: " as the Server Address and ",
    sipB3c: " as the Port.",
    sipB4: "Save, then tap IncTiers in your server list to join.",
    sipQuestions: "Server questions",
    sipQ1: "What is the IncTiers server IP?",
    sipA1: "The server IP is {ip}. Java Edition uses the default port 25565, so you don't need to add a port. On Bedrock Edition, use port 19132.",
    sipQ2: "Which Minecraft versions can join?",
    sipA2: "Java Edition players can join on any version from 1.21 - 26.3. Bedrock players should use an up-to-date version of Bedrock Edition.",
    sipQ3: "Can I join from Bedrock Edition?",
    sipA3: "Yes. Bedrock players on Windows, phones and tablets can join at {ip} on port 19132, and they don't need a Java account.",
    sipQ4: "Can I join on Xbox, PlayStation or Switch?",
    sipA4: "Consoles don't let you add custom servers directly, so the easiest way to play on Bedrock is from Windows, a phone or a tablet.",
    sipQ5: "Why can't I connect?",
    sipA5: "Check that you typed {ip} correctly and, on Bedrock, that the port is 19132. If the status on this page shows the server as offline, try again later.",
    sipExplore: "Explore the rankings",
  },
  Русский: {
    home: "Главная",
    rankings: "Рейтинги",
    discords: "Дискорды",
    serverIp: "IP сервера",
    events: "Ивенты",
    searchPlaceholder: "Поиск игрока...",
    information: "Информация",
    heroTitle: "Тир-лист Minecraft PvP",
    heroDesc: "IncTiers ведёт тир-лист по Minecraft PvP. Игроков тестируют в режимах, распределяют по тирам от 1 до 5 и выстраивают в одном общем рейтинге.",
    viewRankings: "Смотреть рейтинги",
    getTierTested: "Пройди тир-тест",
    topPlayers: "ТОП ИГРОКОВ",
    fullLeaderboard: "Полный рейтинг",
    online: "Онлайн",
    gamemodes: "Режимы",
    getTierTestedTitle: "Пройди тир-тест",
    getTierTestedDesc: "Тир-тесты проходят прямо в игре на Incorrect.play.ski. Встань в очередь на режим, сразись с одним из тестеров и получи свой тир.",
    tiersAndPoints: "Тиры и очки",
    tiersAndPointsDesc: "В каждом режиме пять тиров, и каждый делится на High (высокий) и Low (низкий). Тиры приносят очки, а очки определяют твое место в рейтинге.",
    titles: "Титулы",
    titlesDesc: "Твой титул зависит от суммы очков во всех режимах.",
    upcomingEvents: "Ближайшие ивенты",
    allEvents: "Все ивенты",
    serverAddress: "АДРЕС СЕРВЕРА",
    javaEdition: "JAVA ИЗДАНИЕ",
    bedrockEdition: "BEDROCK ИЗДАНИЕ",
    copied: "Скопировано!",
    copyIp: "IP сервера",
    overallTitle: "Общий рейтинг Minecraft PvP",
    playersRanked: "игроков в рейтинге по очкам в 8 режимах",
    tierRange: "Игроки в рейтинге: от HT1 до LT5",
    serverIpLabel: "IP СЕРВЕРА",
    playersOnline: "игроков онлайн",
    offline: "Оффлайн",
    ltmTitle: "Ограниченные режимы",
    ltmComing: "Ограниченные режимы скоро появятся!",
    ltmDesc: "Мы работаем над LTM — командными рейтингами для разных кит-ивентов, но сначала займёмся другими задачами :)",
    learnMore: "Подробнее",
    pts: "оч.",
    pointsWord: "очков",
    under: "Меньше",
    explore: "Разделы",
    guides: "Гайды",
    footerDesc: "Тир-лист Minecraft PvP. Рейтинги, тир-тесты и ивенты для игроков на Java и Bedrock.",
    step1Pre: "Зайди на",
    step1Post: "через Java (1.21 - 26.3) или Bedrock.",
    step2Pre: "Введи",
    step2Post: "и выбери режим, в котором хочешь пройти тест.",
    step3: "Выбери свой регион, чтобы встать в очередь на тест в этом режиме.",
    step4: "Когда тестер из твоего региона освободится, тебя переместят на приватную арену с официальным китом.",
    step5: "Сразись с тестером. Новый тир появится в твоём профиле после теста.",
    faqTitle: "Частые вопросы",
    faqDesc: "Короткие ответы про тиры, тир-тесты, очки и сервер.",
    faq1q: "Что такое IncTiers?",
    faq1a: "IncTiers — тир-лист по Minecraft PvP. Он ранжирует игроков в восьми режимах (Vanilla/Crystal PvP, UHC, Pot, NethOP, SMP, Sword, Axe и Mace) от High Tier 1 до Low Tier 5 и объединяет тиры в один общий рейтинг.",
    faq2q: "Что значат HT1, LT1 и другие тиры?",
    faq2a: "В каждом режиме пять тиров, Tier 1 — лучший. Каждый тир делится на High (HT) и Low (LT): HT1 — высший ранг, LT5 — низший. Полный порядок: HT1, LT1, HT2, LT2 и так далее до LT5.",
    faq3q: "Как пройти тир-тест?",
    faq3a: "Зайди на сервер, введи /tiertest, выбери режим и регион, затем сразись с тестером на приватной арене. Новый тир появится в профиле после теста.",
    faq4q: "Как считается общий рейтинг?",
    faq4a: "Каждый тир даёт очки (HT1 = 60, LT1 = 45, HT2 = 30 ... LT5 = 1). Очки со всех режимов суммируются и определяют место в общем рейтинге.",
    faq5q: "Что за титулы вроде Combat Master?",
    faq5a: "Титул зависит от суммы очков во всех режимах: от Rookie (меньше 10 очков) до Combat Grandmaster (400+ очков).",
    faq6q: "Что значит retired-тир?",
    faq6a: "Retired-тир означает, что игрок больше не соревнуется в этом режиме. Тир остаётся в профиле, но помечается как retired.",
    faq7q: "Как найти тиры игрока?",
    faq7a: "Введи точный ник в поиск вверху страницы и нажми Enter — откроется профиль игрока.",
    faq8q: "Какой IP у сервера IncTiers?",
    faq8a: "IP сервера — Incorrect.play.ski. Подходит для Java (1.21 - 26.3) и Bedrock.",
    faq9q: "Проводит ли IncTiers ивенты?",
    faq9a: "Да. Загляни на страницу Ивентов: там турниры, ladder-ночи и командные бои.",
    sipEyebrow: "СЕРВЕР MINECRAFT",
    sipTitle: "IP сервера IncTiers",
    sipDesc1: "IP Minecraft-сервера IncTiers — ",
    sipDesc2: ". Игроки Java могут зайти на любой версии от 1.21 до 26.3, а игроки Bedrock — через порт 19132.",
    sipStatus: "СТАТУС СЕРВЕРА",
    sipTierTests: "ТИР-ТЕСТЫ",
    sipPort: "Порт",
    sipHowTo: "Как зайти на сервер IncTiers",
    sipJ1: "Открой Minecraft: Java Edition (любая версия от 1.21 до 26.3).",
    sipJ2: "Нажми «Сетевая игра», затем «Добавить сервер».",
    sipJ3a: "Введи ",
    sipJ3b: " в поле «Адрес сервера» и нажми «Готово».",
    sipJ4: "Выбери IncTiers в списке серверов и нажми «Подключиться».",
    sipB1: "Открой Minecraft: Bedrock Edition и перейди в «Играть» → «Серверы».",
    sipB2: "Прокрути вниз и нажми «Добавить сервер».",
    sipB3a: "Введи ",
    sipB3b: " в поле адреса сервера и ",
    sipB3c: " в поле порта.",
    sipB4: "Сохрани и нажми на IncTiers в списке серверов, чтобы зайти.",
    sipQuestions: "Вопросы о сервере",
    sipQ1: "Какой IP у сервера IncTiers?",
    sipA1: "IP сервера — {ip}. В Java Edition используется стандартный порт 25565, поэтому порт добавлять не нужно. В Bedrock Edition используй порт 19132.",
    sipQ2: "Какие версии Minecraft поддерживаются?",
    sipA2: "Игроки Java Edition могут зайти на любой версии от 1.21 до 26.3. Игрокам Bedrock лучше использовать актуальную версию Bedrock Edition.",
    sipQ3: "Можно ли зайти с Bedrock Edition?",
    sipA3: "Да. Игроки Bedrock на Windows, телефонах и планшетах могут зайти на {ip} через порт 19132, аккаунт Java не нужен.",
    sipQ4: "Можно ли зайти с Xbox, PlayStation или Switch?",
    sipA4: "На консолях нельзя добавлять свои серверы напрямую, поэтому проще всего играть на Bedrock с Windows, телефона или планшета.",
    sipQ5: "Почему не получается подключиться?",
    sipA5: "Проверь, что правильно ввёл {ip}, а на Bedrock — что порт 19132. Если статус на этой странице показывает «Оффлайн», попробуй позже.",
    sipExplore: "Перейти к рейтингам",
  },
  Español: {
    home: "Inicio",
    rankings: "Clasificación",
    discords: "Discords",
    serverIp: "IP del Servidor",
    events: "Eventos",
    searchPlaceholder: "Buscar jugador...",
    information: "Información",
    heroTitle: "La lista de niveles de PvP de Minecraft",
    heroDesc: "IncTiers es una lista de niveles de PvP en Minecraft. Los jugadores son evaluados en ocho modos de juego, colocados en niveles del 1 al 5.",
    viewRankings: "Ver clasificación",
    getTierTested: "Obtener nivel",
    topPlayers: "MEJORES JUGADORES",
    fullLeaderboard: "Tabla completa",
    online: "En línea",
    gamemodes: "Modos de juego",
    getTierTestedTitle: "Obtener prueba de nivel",
    getTierTestedDesc: "Las pruebas ocurren en Incorrect.play.ski.",
    tiersAndPoints: "Niveles y puntos",
    tiersAndPointsDesc: "Cada modo clasifica a los jugadores en cinco niveles.",
    titles: "Títulos",
    titlesDesc: "Tu título sigue tus puntos totales.",
    upcomingEvents: "Próximos eventos",
    allEvents: "Todos los eventos",
    serverAddress: "DIRECCIÓN DEL SERVIDOR",
    javaEdition: "EDICIÓN JAVA",
    bedrockEdition: "EDICIÓN BEDROCK",
    copied: "¡Copiado!",
    copyIp: "Copiar IP",
    sipEyebrow: "SERVIDOR DE MINECRAFT",
    sipTitle: "IP del servidor de IncTiers",
    sipDesc1: "La IP del servidor de Minecraft de IncTiers es ",
    sipDesc2: ". Los jugadores de Java pueden entrar con cualquier versión de la 1.21 a la 26.3, y los de Bedrock por el puerto 19132.",
    sipStatus: "ESTADO DEL SERVIDOR",
    sipTierTests: "PRUEBAS DE NIVEL",
    sipPort: "Puerto",
    sipHowTo: "Cómo entrar al servidor de IncTiers",
    sipJ1: "Abre Minecraft: Java Edition (cualquier versión de la 1.21 a la 26.3).",
    sipJ2: "Haz clic en Multijugador y luego en Añadir servidor.",
    sipJ3a: "Introduce ",
    sipJ3b: " como dirección del servidor y haz clic en Listo.",
    sipJ4: "Selecciona IncTiers en la lista de servidores y haz clic en Unirse al servidor.",
    sipB1: "Abre Minecraft: Bedrock Edition y ve a Jugar y luego a Servidores.",
    sipB2: "Desplázate hacia abajo y toca Añadir servidor.",
    sipB3a: "Introduce ",
    sipB3b: " como dirección del servidor y ",
    sipB3c: " como puerto.",
    sipB4: "Guarda y toca IncTiers en tu lista de servidores para entrar.",
    sipQuestions: "Preguntas sobre el servidor",
    sipQ1: "¿Cuál es la IP del servidor de IncTiers?",
    sipA1: "La IP del servidor es {ip}. Java Edition usa el puerto 25565 por defecto, así que no necesitas añadir un puerto. En Bedrock Edition, usa el puerto 19132.",
    sipQ2: "¿Qué versiones de Minecraft pueden entrar?",
    sipA2: "Los jugadores de Java Edition pueden entrar con cualquier versión de la 1.21 a la 26.3. Los de Bedrock deben usar una versión actualizada de Bedrock Edition.",
    sipQ3: "¿Puedo entrar desde Bedrock Edition?",
    sipA3: "Sí. Los jugadores de Bedrock en Windows, móviles y tabletas pueden entrar en {ip} por el puerto 19132 y no necesitan una cuenta de Java.",
    sipQ4: "¿Puedo entrar desde Xbox, PlayStation o Switch?",
    sipA4: "Las consolas no permiten añadir servidores personalizados directamente, así que lo más fácil es jugar en Bedrock desde Windows, un móvil o una tableta.",
    sipQ5: "¿Por qué no puedo conectarme?",
    sipA5: "Comprueba que escribiste {ip} correctamente y, en Bedrock, que el puerto es 19132. Si el estado de esta página muestra el servidor como desconectado, inténtalo más tarde.",
    sipExplore: "Explorar la clasificación",
  },
  Português: {
    home: "Início",
    rankings: "Classificação",
    discords: "Discords",
    serverIp: "IP do Servidor",
    events: "Eventos",
    searchPlaceholder: "Pesquisar jogador...",
    information: "Informações",
    heroTitle: "A Tier List de PvP do Minecraft",
    heroDesc: "IncTiers é uma tier list de PvP do Minecraft. Jogadores são testados em oito modos.",
    viewRankings: "Ver rankings",
    getTierTested: "Ser testado",
    topPlayers: "MELHORES JOGADORES",
    fullLeaderboard: "Leaderboard completa",
    online: "Online",
    gamemodes: "Modos de jogo",
    getTierTestedTitle: "Fazer teste de tier",
    getTierTestedDesc: "Testes acontecem em Incorrect.play.ski.",
    tiersAndPoints: "Tiers e pontos",
    tiersAndPointsDesc: "Cada modo classifica em cinco tiers.",
    titles: "Títulos",
    titlesDesc: "Seu título acompanha seus pontos totais.",
    upcomingEvents: "Próximos eventos",
    allEvents: "Todos os eventos",
    serverAddress: "ENDEREÇO DO SERVIDOR",
    javaEdition: "EDIÇÃO JAVA",
    bedrockEdition: "EDIÇÃO BEDROCK",
    copied: "Copiado!",
    copyIp: "Copiar IP",
    sipEyebrow: "SERVIDOR DE MINECRAFT",
    sipTitle: "IP do servidor IncTiers",
    sipDesc1: "O IP do servidor de Minecraft do IncTiers é ",
    sipDesc2: ". Jogadores de Java podem entrar em qualquer versão de 1.21 a 26.3, e jogadores de Bedrock pela porta 19132.",
    sipStatus: "STATUS DO SERVIDOR",
    sipTierTests: "TESTES DE TIER",
    sipPort: "Porta",
    sipHowTo: "Como entrar no servidor IncTiers",
    sipJ1: "Abra o Minecraft: Java Edition (qualquer versão de 1.21 a 26.3).",
    sipJ2: "Clique em Multijogador e depois em Adicionar servidor.",
    sipJ3a: "Digite ",
    sipJ3b: " como endereço do servidor e clique em Concluído.",
    sipJ4: "Selecione IncTiers na lista de servidores e clique em Entrar no servidor.",
    sipB1: "Abra o Minecraft: Bedrock Edition e vá em Jogar e depois em Servidores.",
    sipB2: "Role para baixo e toque em Adicionar servidor.",
    sipB3a: "Digite ",
    sipB3b: " como endereço do servidor e ",
    sipB3c: " como porta.",
    sipB4: "Salve e toque em IncTiers na sua lista de servidores para entrar.",
    sipQuestions: "Perguntas sobre o servidor",
    sipQ1: "Qual é o IP do servidor IncTiers?",
    sipA1: "O IP do servidor é {ip}. O Java Edition usa a porta padrão 25565, então você não precisa adicionar uma porta. No Bedrock Edition, use a porta 19132.",
    sipQ2: "Quais versões do Minecraft podem entrar?",
    sipA2: "Jogadores de Java Edition podem entrar em qualquer versão de 1.21 a 26.3. Jogadores de Bedrock devem usar uma versão atualizada do Bedrock Edition.",
    sipQ3: "Posso entrar pelo Bedrock Edition?",
    sipA3: "Sim. Jogadores de Bedrock no Windows, celulares e tablets podem entrar em {ip} pela porta 19132, sem precisar de conta Java.",
    sipQ4: "Posso entrar pelo Xbox, PlayStation ou Switch?",
    sipA4: "Os consoles não permitem adicionar servidores personalizados diretamente, então o jeito mais fácil de jogar no Bedrock é pelo Windows, celular ou tablet.",
    sipQ5: "Por que não consigo conectar?",
    sipA5: "Verifique se digitou {ip} corretamente e, no Bedrock, se a porta é 19132. Se o status nesta página mostrar o servidor como offline, tente novamente mais tarde.",
    sipExplore: "Explorar os rankings",
  },
  Français: {
    home: "Accueil",
    rankings: "Classements",
    discords: "Discords",
    serverIp: "IP du serveur",
    events: "Événements",
    searchPlaceholder: "Rechercher un joueur...",
    information: "Information",
    heroTitle: "La Tier List PvP Minecraft",
    heroDesc: "IncTiers est une tier list PvP Minecraft. Les joueurs sont testés dans huit modes.",
    viewRankings: "Voir les classements",
    getTierTested: "Passer un test",
    topPlayers: "MEILLEURS JOUEURS",
    fullLeaderboard: "Classement complet",
    online: "En ligne",
    gamemodes: "Modes de jeu",
    getTierTestedTitle: "Passer un test de tier",
    getTierTestedDesc: "Les tests ont lieu sur Incorrect.play.ski.",
    tiersAndPoints: "Tiers et points",
    tiersAndPointsDesc: "Chaque mode classe les joueurs en cinq tiers.",
    titles: "Titres",
    titlesDesc: "Votre titre dépend de vos points totaux.",
    upcomingEvents: "Événements à venir",
    allEvents: "Tous les événements",
    serverAddress: "ADRESSE DU SERVEUR",
    javaEdition: "ÉDITION JAVA",
    bedrockEdition: "ÉDITION BEDROCK",
    copied: "Copié !",
    copyIp: "Copier l'IP",
    sipEyebrow: "SERVEUR MINECRAFT",
    sipTitle: "IP du serveur IncTiers",
    sipDesc1: "L'IP du serveur Minecraft IncTiers est ",
    sipDesc2: ". Les joueurs Java peuvent se connecter avec n'importe quelle version de 1.21 à 26.3, et les joueurs Bedrock via le port 19132.",
    sipStatus: "STATUT DU SERVEUR",
    sipTierTests: "TESTS DE TIER",
    sipPort: "Port",
    sipHowTo: "Comment rejoindre le serveur IncTiers",
    sipJ1: "Ouvre Minecraft : Java Edition (n'importe quelle version de 1.21 à 26.3).",
    sipJ2: "Clique sur Multijoueur, puis sur Ajouter un serveur.",
    sipJ3a: "Saisis ",
    sipJ3b: " comme adresse du serveur et clique sur Terminé.",
    sipJ4: "Sélectionne IncTiers dans la liste des serveurs et clique sur Rejoindre le serveur.",
    sipB1: "Ouvre Minecraft : Bedrock Edition et va dans Jouer, puis Serveurs.",
    sipB2: "Fais défiler vers le bas et appuie sur Ajouter un serveur.",
    sipB3a: "Saisis ",
    sipB3b: " comme adresse du serveur et ",
    sipB3c: " comme port.",
    sipB4: "Enregistre, puis appuie sur IncTiers dans ta liste de serveurs pour rejoindre.",
    sipQuestions: "Questions sur le serveur",
    sipQ1: "Quelle est l'IP du serveur IncTiers ?",
    sipA1: "L'IP du serveur est {ip}. Java Edition utilise le port par défaut 25565, tu n'as donc pas besoin d'ajouter de port. Sur Bedrock Edition, utilise le port 19132.",
    sipQ2: "Quelles versions de Minecraft peuvent se connecter ?",
    sipA2: "Les joueurs Java Edition peuvent se connecter avec n'importe quelle version de 1.21 à 26.3. Les joueurs Bedrock doivent utiliser une version à jour de Bedrock Edition.",
    sipQ3: "Puis-je me connecter depuis Bedrock Edition ?",
    sipA3: "Oui. Les joueurs Bedrock sur Windows, téléphone et tablette peuvent rejoindre {ip} sur le port 19132, sans compte Java.",
    sipQ4: "Puis-je me connecter depuis Xbox, PlayStation ou Switch ?",
    sipA4: "Les consoles ne permettent pas d'ajouter des serveurs personnalisés directement ; le plus simple est de jouer sur Bedrock depuis Windows, un téléphone ou une tablette.",
    sipQ5: "Pourquoi je n'arrive pas à me connecter ?",
    sipA5: "Vérifie que tu as bien saisi {ip} et, sur Bedrock, que le port est 19132. Si le statut de cette page indique que le serveur est hors ligne, réessaie plus tard.",
    sipExplore: "Découvrir les classements",
  },
  Deutsch: {
    home: "Startseite",
    rankings: "Rangliste",
    discords: "Discords",
    serverIp: "Server-IP",
    events: "Events",
    searchPlaceholder: "Spieler suchen...",
    information: "Informationen",
    heroTitle: "Die Minecraft PvP Tier List",
    heroDesc: "IncTiers ist eine Minecraft PvP Tier List.",
    viewRankings: "Rangliste ansehen",
    getTierTested: "Testen lassen",
    topPlayers: "TOP-SPIELER",
    fullLeaderboard: "Komplette Bestenliste",
    online: "Online",
    gamemodes: "Spielmodi",
    getTierTestedTitle: "Tier-Test machen",
    getTierTestedDesc: "Tests finden auf Incorrect.play.ski statt.",
    tiersAndPoints: "Tiers und Punkte",
    tiersAndPointsDesc: "Jeder Modus ordnet Spieler in fünf Tiers ein.",
    titles: "Titel",
    titlesDesc: "Dein Titel basiert auf deinen Gesamtpunkten.",
    upcomingEvents: "Kommende Events",
    allEvents: "Alle Events",
    serverAddress: "SERVER-ADRESSE",
    javaEdition: "JAVA EDITION",
    bedrockEdition: "BEDROCK EDITION",
    copied: "Kopiert!",
    copyIp: "Server-IP kopieren",
    sipEyebrow: "MINECRAFT-SERVER",
    sipTitle: "IncTiers Server-IP",
    sipDesc1: "Die IP des IncTiers-Minecraft-Servers lautet ",
    sipDesc2: ". Java-Spieler können mit jeder Version von 1.21 bis 26.3 beitreten, Bedrock-Spieler über Port 19132.",
    sipStatus: "SERVERSTATUS",
    sipTierTests: "TIER-TESTS",
    sipPort: "Port",
    sipHowTo: "So trittst du dem IncTiers-Server bei",
    sipJ1: "Öffne Minecraft: Java Edition (jede Version von 1.21 bis 26.3).",
    sipJ2: "Klicke auf Mehrspieler und dann auf Server hinzufügen.",
    sipJ3a: "Gib ",
    sipJ3b: " als Serveradresse ein und klicke auf Fertig.",
    sipJ4: "Wähle IncTiers in der Serverliste aus und klicke auf Server beitreten.",
    sipB1: "Öffne Minecraft: Bedrock Edition und gehe auf Spielen, dann Server.",
    sipB2: "Scrolle nach unten und tippe auf Server hinzufügen.",
    sipB3a: "Gib ",
    sipB3b: " als Serveradresse und ",
    sipB3c: " als Port ein.",
    sipB4: "Speichere und tippe in deiner Serverliste auf IncTiers, um beizutreten.",
    sipQuestions: "Fragen zum Server",
    sipQ1: "Wie lautet die IP des IncTiers-Servers?",
    sipA1: "Die Server-IP lautet {ip}. Die Java Edition nutzt den Standardport 25565, du musst also keinen Port angeben. In der Bedrock Edition verwendest du Port 19132.",
    sipQ2: "Welche Minecraft-Versionen können beitreten?",
    sipA2: "Spieler der Java Edition können mit jeder Version von 1.21 bis 26.3 beitreten. Bedrock-Spieler sollten eine aktuelle Version der Bedrock Edition verwenden.",
    sipQ3: "Kann ich über die Bedrock Edition beitreten?",
    sipA3: "Ja. Bedrock-Spieler auf Windows, Smartphones und Tablets können {ip} über Port 19132 beitreten und brauchen keinen Java-Account.",
    sipQ4: "Kann ich mit Xbox, PlayStation oder Switch beitreten?",
    sipA4: "Auf Konsolen lassen sich keine eigenen Server direkt hinzufügen. Am einfachsten spielst du Bedrock daher mit Windows, Smartphone oder Tablet.",
    sipQ5: "Warum kann ich mich nicht verbinden?",
    sipA5: "Prüfe, ob du {ip} korrekt eingegeben hast und bei Bedrock, ob der Port 19132 ist. Wenn der Status auf dieser Seite den Server als offline anzeigt, versuche es später erneut.",
    sipExplore: "Rangliste ansehen",
  },
  Polski: {
    home: "Strona główna",
    rankings: "Rankingi",
    discords: "Discords",
    serverIp: "IP serwera",
    events: "Wydarzenia",
    searchPlaceholder: "Szukaj gracza...",
    information: "Informacje",
    heroTitle: "Lista poziomów PvP w Minecraft",
    heroDesc: "IncTiers to lista poziomów PvP w Minecraft.",
    viewRankings: "Zobacz rankingi",
    getTierTested: "Zdobądź poziom",
    topPlayers: "NAJLEPSI GRACZE",
    fullLeaderboard: "Pełny ranking",
    online: "Online",
    gamemodes: "Tryby gry",
    getTierTestedTitle: "Przetestuj swój poziom",
    getTierTestedDesc: "Testy odbywają się na Incorrect.play.ski.",
    tiersAndPoints: "Poziomy i punkty",
    tiersAndPointsDesc: "Każdy tryb dzieli graczy na pięć poziomów.",
    titles: "Tytuły",
    titlesDesc: "Twój tytuł zależy od łącznej liczby punktów.",
    upcomingEvents: "Nadchodzące wydarzenia",
    allEvents: "Wszystkie wydarzenia",
    serverAddress: "ADRES SERWERA",
    javaEdition: "WERSJA JAVA",
    bedrockEdition: "WERSJA BEDROCK",
    copied: "Skopiowano!",
    copyIp: "Kopiuj IP",
    sipEyebrow: "SERWER MINECRAFT",
    sipTitle: "IP serwera IncTiers",
    sipDesc1: "IP serwera Minecraft IncTiers to ",
    sipDesc2: ". Gracze Java mogą dołączyć na dowolnej wersji od 1.21 do 26.3, a gracze Bedrock przez port 19132.",
    sipStatus: "STATUS SERWERA",
    sipTierTests: "TESTY TIERÓW",
    sipPort: "Port",
    sipHowTo: "Jak dołączyć do serwera IncTiers",
    sipJ1: "Otwórz Minecraft: Java Edition (dowolna wersja od 1.21 do 26.3).",
    sipJ2: "Kliknij Gra wieloosobowa, a potem Dodaj serwer.",
    sipJ3a: "Wpisz ",
    sipJ3b: " jako adres serwera i kliknij Gotowe.",
    sipJ4: "Wybierz IncTiers z listy serwerów i kliknij Dołącz do serwera.",
    sipB1: "Otwórz Minecraft: Bedrock Edition i przejdź do Graj, a potem Serwery.",
    sipB2: "Przewiń w dół i dotknij Dodaj serwer.",
    sipB3a: "Wpisz ",
    sipB3b: " jako adres serwera i ",
    sipB3c: " jako port.",
    sipB4: "Zapisz, a następnie dotknij IncTiers na liście serwerów, aby dołączyć.",
    sipQuestions: "Pytania o serwer",
    sipQ1: "Jakie jest IP serwera IncTiers?",
    sipA1: "IP serwera to {ip}. Java Edition używa domyślnego portu 25565, więc nie musisz dodawać portu. W Bedrock Edition użyj portu 19132.",
    sipQ2: "Jakie wersje Minecrafta mogą dołączyć?",
    sipA2: "Gracze Java Edition mogą dołączyć na dowolnej wersji od 1.21 do 26.3. Gracze Bedrock powinni używać aktualnej wersji Bedrock Edition.",
    sipQ3: "Czy mogę dołączyć z Bedrock Edition?",
    sipA3: "Tak. Gracze Bedrock na Windowsie, telefonach i tabletach mogą dołączyć do {ip} przez port 19132 i nie potrzebują konta Java.",
    sipQ4: "Czy mogę dołączyć z Xbox, PlayStation lub Switcha?",
    sipA4: "Konsole nie pozwalają bezpośrednio dodawać własnych serwerów, więc najłatwiej grać w Bedrock z Windowsa, telefonu lub tabletu.",
    sipQ5: "Dlaczego nie mogę się połączyć?",
    sipA5: "Sprawdź, czy poprawnie wpisałeś {ip} oraz czy w Bedrock port to 19132. Jeśli status na tej stronie pokazuje serwer jako offline, spróbuj ponownie później.",
    sipExplore: "Zobacz rankingi",
  },
  Italiano: {
    home: "Home",
    rankings: "Classifiche",
    discords: "Discords",
    serverIp: "IP Server",
    events: "Eventi",
    searchPlaceholder: "Cerca giocatore...",
    information: "Informazioni",
    heroTitle: "La Tier List PvP di Minecraft",
    heroDesc: "IncTiers è una tier list PvP di Minecraft.",
    viewRankings: "Vedi classifiche",
    getTierTested: "Ottieni tier",
    topPlayers: "MIGLIORI GIOCATORI",
    fullLeaderboard: "Classifica completa",
    online: "Online",
    gamemodes: "Modalità di gioco",
    getTierTestedTitle: "Ottieni un test",
    getTierTestedDesc: "I test avvengono su Incorrect.play.ski.",
    tiersAndPoints: "Tier e punti",
    tiersAndPointsDesc: "Ogni modalità classifica in cinque tier.",
    titles: "Titoli",
    titlesDesc: "Il tuo titolo dipende dai punti totali.",
    upcomingEvents: "Prossimi eventi",
    allEvents: "Tutti gli eventi",
    serverAddress: "INDIRIZZO SERVER",
    javaEdition: "EDIZIONE JAVA",
    bedrockEdition: "EDIZIONE BEDROCK",
    copied: "Copiato!",
    copyIp: "Copia IP",
    sipEyebrow: "SERVER MINECRAFT",
    sipTitle: "IP del server IncTiers",
    sipDesc1: "L'IP del server Minecraft IncTiers è ",
    sipDesc2: ". I giocatori Java possono entrare con qualsiasi versione da 1.21 a 26.3, e i giocatori Bedrock dalla porta 19132.",
    sipStatus: "STATO DEL SERVER",
    sipTierTests: "TIER TEST",
    sipPort: "Porta",
    sipHowTo: "Come entrare nel server IncTiers",
    sipJ1: "Apri Minecraft: Java Edition (qualsiasi versione da 1.21 a 26.3).",
    sipJ2: "Clicca su Multigiocatore, poi su Aggiungi server.",
    sipJ3a: "Inserisci ",
    sipJ3b: " come indirizzo del server e clicca su Fine.",
    sipJ4: "Seleziona IncTiers nella lista dei server e clicca su Entra nel server.",
    sipB1: "Apri Minecraft: Bedrock Edition e vai su Gioca, poi Server.",
    sipB2: "Scorri in basso e tocca Aggiungi server.",
    sipB3a: "Inserisci ",
    sipB3b: " come indirizzo del server e ",
    sipB3c: " come porta.",
    sipB4: "Salva, poi tocca IncTiers nella lista dei server per entrare.",
    sipQuestions: "Domande sul server",
    sipQ1: "Qual è l'IP del server IncTiers?",
    sipA1: "L'IP del server è {ip}. Java Edition usa la porta predefinita 25565, quindi non serve aggiungere una porta. Su Bedrock Edition usa la porta 19132.",
    sipQ2: "Quali versioni di Minecraft possono entrare?",
    sipA2: "I giocatori Java Edition possono entrare con qualsiasi versione da 1.21 a 26.3. I giocatori Bedrock dovrebbero usare una versione aggiornata di Bedrock Edition.",
    sipQ3: "Posso entrare da Bedrock Edition?",
    sipA3: "Sì. I giocatori Bedrock su Windows, telefoni e tablet possono entrare su {ip} dalla porta 19132 e non serve un account Java.",
    sipQ4: "Posso entrare da Xbox, PlayStation o Switch?",
    sipA4: "Le console non permettono di aggiungere server personalizzati direttamente, quindi il modo più semplice per giocare su Bedrock è da Windows, telefono o tablet.",
    sipQ5: "Perché non riesco a connettermi?",
    sipA5: "Controlla di aver scritto correttamente {ip} e, su Bedrock, che la porta sia 19132. Se lo stato in questa pagina mostra il server offline, riprova più tardi.",
    sipExplore: "Esplora le classifiche",
  },
  Nederlands: {
    home: "Home",
    rankings: "Ranglijst",
    discords: "Discords",
    serverIp: "Server IP",
    events: "Evenementen",
    searchPlaceholder: "Zoek speler...",
    information: "Informatie",
    heroTitle: "De Minecraft PvP Tierlijst",
    heroDesc: "IncTiers is een Minecraft PvP tierlijst.",
    viewRankings: "Bekijk ranglijst",
    getTierTested: "Test aanvragen",
    topPlayers: "TOPSPELERS",
    fullLeaderboard: "Volledige leaderboard",
    online: "Online",
    gamemodes: "Spelmodi",
    getTierTestedTitle: "Word getest",
    getTierTestedDesc: "Tests vinden plaats op Incorrect.play.ski.",
    tiersAndPoints: "Tiers en punten",
    tiersAndPointsDesc: "Elke modus rangschikt in vijf tiers.",
    titles: "Titels",
    titlesDesc: "Je titel volgt je totale punten.",
    upcomingEvents: "Aankomende evenementen",
    allEvents: "Alle evenementen",
    serverAddress: "SERVERADRES",
    javaEdition: "JAVA EDITIE",
    bedrockEdition: "BEDROCK EDITIE",
    copied: "Gekopieerd!",
    copyIp: "Kopieer IP",
    sipEyebrow: "MINECRAFT-SERVER",
    sipTitle: "IncTiers server-IP",
    sipDesc1: "Het IP van de IncTiers Minecraft-server is ",
    sipDesc2: ". Java-spelers kunnen joinen met elke versie van 1.21 tot 26.3, en Bedrock-spelers via poort 19132.",
    sipStatus: "SERVERSTATUS",
    sipTierTests: "TIERTESTS",
    sipPort: "Poort",
    sipHowTo: "Zo join je de IncTiers-server",
    sipJ1: "Open Minecraft: Java Edition (elke versie van 1.21 tot 26.3).",
    sipJ2: "Klik op Multiplayer en dan op Server toevoegen.",
    sipJ3a: "Voer ",
    sipJ3b: " in als serveradres en klik op Klaar.",
    sipJ4: "Selecteer IncTiers in de serverlijst en klik op Server joinen.",
    sipB1: "Open Minecraft: Bedrock Edition en ga naar Spelen en dan Servers.",
    sipB2: "Scroll omlaag en tik op Server toevoegen.",
    sipB3a: "Voer ",
    sipB3b: " in als serveradres en ",
    sipB3c: " als poort.",
    sipB4: "Sla op en tik op IncTiers in je serverlijst om te joinen.",
    sipQuestions: "Vragen over de server",
    sipQ1: "Wat is het IP van de IncTiers-server?",
    sipA1: "Het server-IP is {ip}. Java Edition gebruikt de standaardpoort 25565, dus je hoeft geen poort toe te voegen. Gebruik op Bedrock Edition poort 19132.",
    sipQ2: "Welke Minecraft-versies kunnen joinen?",
    sipA2: "Spelers van Java Edition kunnen joinen met elke versie van 1.21 tot 26.3. Bedrock-spelers kunnen het best een actuele versie van Bedrock Edition gebruiken.",
    sipQ3: "Kan ik joinen vanaf Bedrock Edition?",
    sipA3: "Ja. Bedrock-spelers op Windows, telefoons en tablets kunnen joinen op {ip} via poort 19132, zonder Java-account.",
    sipQ4: "Kan ik joinen op Xbox, PlayStation of Switch?",
    sipA4: "Op consoles kun je niet rechtstreeks eigen servers toevoegen, dus Bedrock speel je het makkelijkst vanaf Windows, een telefoon of een tablet.",
    sipQ5: "Waarom kan ik niet verbinden?",
    sipA5: "Controleer of je {ip} goed hebt getypt en of de poort op Bedrock 19132 is. Als de status op deze pagina de server als offline toont, probeer het later opnieuw.",
    sipExplore: "Bekijk de ranglijsten",
  },
  Türkçe: {
    home: "Ana Sayfa",
    rankings: "Sıralama",
    discords: "Discordlar",
    serverIp: "Sunucu IP",
    events: "Etkinlikler",
    searchPlaceholder: "Oyuncu ara...",
    information: "Bilgi",
    heroTitle: "Minecraft PvP Seviye Listesi",
    heroDesc: "IncTiers bir Minecraft PvP tier listesidir.",
    viewRankings: "Sıralamaları gör",
    getTierTested: "Test ol",
    topPlayers: "EN İYİ OYUNCULAR",
    fullLeaderboard: "Tam sıralama",
    online: "Çevrimiçi",
    gamemodes: "Oyun Modları",
    getTierTestedTitle: "Seviye testi ol",
    getTierTestedDesc: "Testler Incorrect.play.ski üzerinde yapılır.",
    tiersAndPoints: "Seviyeler ve Puanlar",
    tiersAndPointsDesc: "Her mod oyuncuları beş seviyeye ayırır.",
    titles: "Unvanlar",
    titlesDesc: "Unvanınız toplam puanınıza göre belirlenir.",
    upcomingEvents: "Yaklaşan etkinlikler",
    allEvents: "Tüm etkinlikler",
    serverAddress: "SUNUCU ADRESİ",
    javaEdition: "JAVA SÜRÜMÜ",
    bedrockEdition: "BEDROCK SÜRÜMÜ",
    copied: "Kopyalandı!",
    copyIp: "IP'yi Kopyala",
    sipEyebrow: "MINECRAFT SUNUCUSU",
    sipTitle: "IncTiers Sunucu IP'si",
    sipDesc1: "IncTiers Minecraft sunucusunun IP'si ",
    sipDesc2: ". Java oyuncuları 1.21 - 26.3 arasındaki herhangi bir sürümle, Bedrock oyuncuları ise 19132 portuyla katılabilir.",
    sipStatus: "SUNUCU DURUMU",
    sipTierTests: "TİER TESTLERİ",
    sipPort: "Port",
    sipHowTo: "IncTiers sunucusuna nasıl katılırsın",
    sipJ1: "Minecraft: Java Edition'ı aç (1.21 - 26.3 arasındaki herhangi bir sürüm).",
    sipJ2: "Çok Oyunculu'ya, ardından Sunucu Ekle'ye tıkla.",
    sipJ3a: "",
    sipJ3b: " adresini Sunucu Adresi olarak gir ve Bitti'ye tıkla.",
    sipJ4: "Sunucu listesinde IncTiers'ı seç ve Sunucuya Katıl'a tıkla.",
    sipB1: "Minecraft: Bedrock Edition'ı aç, Oyna'ya, ardından Sunucular'a git.",
    sipB2: "Aşağı kaydır ve Sunucu Ekle'ye dokun.",
    sipB3a: "",
    sipB3b: " adresini Sunucu Adresi, ",
    sipB3c: " değerini Port olarak gir.",
    sipB4: "Kaydet, ardından katılmak için sunucu listende IncTiers'a dokun.",
    sipQuestions: "Sunucu soruları",
    sipQ1: "IncTiers sunucusunun IP'si nedir?",
    sipA1: "Sunucu IP'si {ip}. Java Edition varsayılan 25565 portunu kullanır, yani port eklemene gerek yok. Bedrock Edition'da 19132 portunu kullan.",
    sipQ2: "Hangi Minecraft sürümleri katılabilir?",
    sipA2: "Java Edition oyuncuları 1.21 - 26.3 arasındaki herhangi bir sürümle katılabilir. Bedrock oyuncuları Bedrock Edition'ın güncel bir sürümünü kullanmalı.",
    sipQ3: "Bedrock Edition'dan katılabilir miyim?",
    sipA3: "Evet. Windows, telefon ve tabletteki Bedrock oyuncuları {ip} adresine 19132 portundan katılabilir ve Java hesabına ihtiyaç duymaz.",
    sipQ4: "Xbox, PlayStation veya Switch'ten katılabilir miyim?",
    sipA4: "Konsollar doğrudan özel sunucu eklemeye izin vermez, bu yüzden Bedrock'ta oynamanın en kolay yolu Windows, telefon veya tablettir.",
    sipQ5: "Neden bağlanamıyorum?",
    sipA5: "{ip} adresini doğru yazdığını ve Bedrock'ta portun 19132 olduğunu kontrol et. Bu sayfadaki durum sunucuyu çevrimdışı gösteriyorsa daha sonra tekrar dene.",
    sipExplore: "Sıralamalara göz at",
  },
  Čeština: {
    home: "Domů",
    rankings: "Žebříček",
    discords: "Discords",
    serverIp: "IP serveru",
    events: "Události",
    searchPlaceholder: "Hledat hráče...",
    information: "Informace",
    heroTitle: "Minecraft PvP Tier List",
    heroDesc: "IncTiers je Minecraft PvP tier list.",
    viewRankings: "Zobrazit žebříček",
    getTierTested: "Získat tier",
    topPlayers: "NEJLEPŠÍ HRÁČI",
    fullLeaderboard: "Celý žebříček",
    online: "Online",
    gamemodes: "Herní módy",
    getTierTestedTitle: "Získat tier test",
    getTierTestedDesc: "Testy probíhají na Incorrect.play.ski.",
    tiersAndPoints: "Tiers a body",
    tiersAndPointsDesc: "Každý mód řadí hráče do pěti tierů.",
    titles: "Tituly",
    titlesDesc: "Tvůj titul závisí na celkových bodech.",
    upcomingEvents: "Nadcházející události",
    allEvents: "Všechny události",
    serverAddress: "ADRESA SERVERU",
    javaEdition: "JAVA EDICE",
    bedrockEdition: "BEDROCK EDICE",
    copied: "Zkopírováno!",
    copyIp: "Kopírovat IP",
    sipEyebrow: "MINECRAFT SERVER",
    sipTitle: "IP serveru IncTiers",
    sipDesc1: "IP minecraftového serveru IncTiers je ",
    sipDesc2: ". Hráči Javy se mohou připojit na jakékoli verzi od 1.21 do 26.3 a hráči Bedrocku přes port 19132.",
    sipStatus: "STAV SERVERU",
    sipTierTests: "TIER TESTY",
    sipPort: "Port",
    sipHowTo: "Jak se připojit na server IncTiers",
    sipJ1: "Otevři Minecraft: Java Edition (jakákoli verze od 1.21 do 26.3).",
    sipJ2: "Klikni na Hra více hráčů a poté na Přidat server.",
    sipJ3a: "Zadej ",
    sipJ3b: " jako adresu serveru a klikni na Hotovo.",
    sipJ4: "Vyber IncTiers v seznamu serverů a klikni na Připojit se k serveru.",
    sipB1: "Otevři Minecraft: Bedrock Edition a přejdi na Hrát a poté na Servery.",
    sipB2: "Posuň se dolů a klepni na Přidat server.",
    sipB3a: "Zadej ",
    sipB3b: " jako adresu serveru a ",
    sipB3c: " jako port.",
    sipB4: "Ulož a pro připojení klepni na IncTiers v seznamu serverů.",
    sipQuestions: "Otázky o serveru",
    sipQ1: "Jaká je IP serveru IncTiers?",
    sipA1: "IP serveru je {ip}. Java Edition používá výchozí port 25565, takže port přidávat nemusíš. V Bedrock Edition použij port 19132.",
    sipQ2: "Jaké verze Minecraftu se mohou připojit?",
    sipA2: "Hráči Java Edition se mohou připojit na jakékoli verzi od 1.21 do 26.3. Hráči Bedrocku by měli používat aktuální verzi Bedrock Edition.",
    sipQ3: "Mohu se připojit z Bedrock Edition?",
    sipA3: "Ano. Hráči Bedrocku na Windows, telefonech a tabletech se mohou připojit na {ip} přes port 19132 a nepotřebují účet Java.",
    sipQ4: "Mohu se připojit z Xboxu, PlayStationu nebo Switche?",
    sipA4: "Konzole neumožňují přidávat vlastní servery přímo, takže nejsnáze se na Bedrocku hraje z Windows, telefonu nebo tabletu.",
    sipQ5: "Proč se nemohu připojit?",
    sipA5: "Zkontroluj, že jsi správně napsal {ip} a na Bedrocku že je port 19132. Pokud stav na této stránce ukazuje server jako offline, zkus to později.",
    sipExplore: "Prozkoumat žebříčky",
  },
  Svenska: {
    home: "Hem",
    rankings: "Ranking",
    discords: "Discords",
    serverIp: "Server-IP",
    events: "Evenemang",
    searchPlaceholder: "Sök spelare...",
    information: "Information",
    heroTitle: "Minecraft PvP Tier List",
    heroDesc: "IncTiers är en Minecraft PvP tier list.",
    viewRankings: "Visa ranking",
    getTierTested: "Testa tier",
    topPlayers: "TOPPSPELARE",
    fullLeaderboard: "Fullständig ranking",
    online: "Online",
    gamemodes: "Spellägen",
    getTierTestedTitle: "Få tier-test",
    getTierTestedDesc: "Tester sker på Incorrect.play.ski.",
    tiersAndPoints: "Tiers och poäng",
    tiersAndPointsDesc: "Varje läge rankar spelare i fem tiers.",
    titles: "Titlar",
    titlesDesc: "Din titel beror på dina totala poäng.",
    upcomingEvents: "Kommende evenemang",
    allEvents: "Alla evenemang",
    serverAddress: "SERVERADRESS",
    javaEdition: "JAVA-UTGÅVA",
    bedrockEdition: "BEDROCK-UTGÅVA",
    copied: "Kopierad!",
    copyIp: "Kopiera IP",
    sipEyebrow: "MINECRAFT-SERVER",
    sipTitle: "IncTiers server-IP",
    sipDesc1: "IP-adressen till IncTiers Minecraft-server är ",
    sipDesc2: ". Java-spelare kan ansluta med vilken version som helst från 1.21 till 26.3, och Bedrock-spelare via port 19132.",
    sipStatus: "SERVERSTATUS",
    sipTierTests: "TIER-TESTER",
    sipPort: "Port",
    sipHowTo: "Så ansluter du till IncTiers-servern",
    sipJ1: "Öppna Minecraft: Java Edition (valfri version från 1.21 till 26.3).",
    sipJ2: "Klicka på Multiplayer och sedan på Lägg till server.",
    sipJ3a: "Ange ",
    sipJ3b: " som serveradress och klicka på Klar.",
    sipJ4: "Välj IncTiers i serverlistan och klicka på Anslut till server.",
    sipB1: "Öppna Minecraft: Bedrock Edition och gå till Spela och sedan Servrar.",
    sipB2: "Scrolla ned och tryck på Lägg till server.",
    sipB3a: "Ange ",
    sipB3b: " som serveradress och ",
    sipB3c: " som port.",
    sipB4: "Spara och tryck sedan på IncTiers i din serverlista för att ansluta.",
    sipQuestions: "Frågor om servern",
    sipQ1: "Vad är IP-adressen till IncTiers-servern?",
    sipA1: "Server-IP:t är {ip}. Java Edition använder standardporten 25565, så du behöver inte lägga till någon port. På Bedrock Edition använder du port 19132.",
    sipQ2: "Vilka Minecraft-versioner kan ansluta?",
    sipA2: "Spelare på Java Edition kan ansluta med vilken version som helst från 1.21 till 26.3. Bedrock-spelare bör använda en uppdaterad version av Bedrock Edition.",
    sipQ3: "Kan jag ansluta från Bedrock Edition?",
    sipA3: "Ja. Bedrock-spelare på Windows, mobiler och surfplattor kan ansluta till {ip} via port 19132 och behöver inget Java-konto.",
    sipQ4: "Kan jag ansluta med Xbox, PlayStation eller Switch?",
    sipA4: "Konsoler låter dig inte lägga till egna servrar direkt, så det enklaste sättet att spela Bedrock är från Windows, en mobil eller en surfplatta.",
    sipQ5: "Varför kan jag inte ansluta?",
    sipA5: "Kontrollera att du skrev {ip} rätt och, på Bedrock, att porten är 19132. Om statusen på den här sidan visar servern som offline, försök igen senare.",
    sipExplore: "Utforska rankingen",
  }
}

const languages = [
  { name: "English", flag: "🇺🇸" },
  { name: "Русский", flag: "🇷🇺" },
  { name: "Español", flag: "🇪🇸" },
  { name: "Português", flag: "🇧🇷" },
  { name: "Français", flag: "🇫🇷" },
  { name: "Deutsch", flag: "🇩🇪" },
  { name: "Polski", flag: "🇵🇱" },
  { name: "Italiano", flag: "🇮🇹" },
  { name: "Nederlands", flag: "🇳🇱" },
  { name: "Türkçe", flag: "🇹🇷" },
  { name: "Čeština", flag: "🇨🇿" },
  { name: "Svenska", flag: "🇸🇪" },
]

const SERVER_IP = "Incorrect.play.ski"
const DISCORD_LINKS = [
  { label: "Incorrect", url: "https://discord.gg/rzAfuzV3YP" },
  { label: "IncTiers", url: "https://discord.gg/WVZnDmHpF5" },
]
const MODE_FULL_NAMES: Record<string, string> = {
  Vanilla: "Vanilla (Crystal PvP)",
  NethOP: "NethOP (Netherite OP)",
  Pot: "Pot (Potion PvP)",
}
const REGION_FULL: Record<string, string> = {
  EU: "Europe",
  NA: "North America",
  AS: "Asia",
  CIS: "CIS",
  ME: "Middle East",
  AU: "Australia",
}
const PROFILE_TIER_PILL = (tier: string) => {
  const t = tier.toUpperCase()
  const lt = t.startsWith("LT")
  if (t.includes("1")) return "bg-[#6e5a22] text-[#f5c542]"
  if (t.includes("2")) return lt ? "bg-[#454d5b] text-[#d0d6df]" : "bg-[#5b6474] text-[#e5e9f0]"
  if (t.includes("3")) return "bg-[#6b3d22] text-[#e0883a]"
  if (t.includes("4")) return "bg-[#3a3560] text-[#a9a3e0]"
  return "bg-[#2e3543] text-[#8b97ab]"
}
const DISCORD_URL = "https://discord.gg/Y8e2REfz3A"
const VERSIONS = "Java 1.21 - 26.3 · Bedrock"

type TabId = "home" | "rankings" | "server-ip" | "events" | "profile"

// Режимы (вкладки рейтингов). title — заголовок как на скриншотах
const MODES = [
  { id: "overall", label: "Overall", icon: "/overall.svg", title: "" },
  { id: "LTMs", label: "LTMs", icon: "/ltm's.svg", title: "" },
  { id: "Vanilla", label: "Vanilla", icon: "/vanilla.svg", title: "Vanilla (Crystal PvP) Tier List" },
  { id: "UHC", label: "UHC", icon: "/uhc.svg", title: "Minecraft UHC Tier List" },
  { id: "Pot", label: "Pot", icon: "/pot.svg", title: "Minecraft Pot PvP Tier List" },
  { id: "NethOP", label: "NethOP", icon: "/nethop.svg", title: "NethOP (Netherite OP) Tier List" },
  { id: "NethPot", label: "NethPot", icon: "/nethop.svg", title: "NethPot (Netherite Pot) Tier List" },
  { id: "SMP", label: "SMP", icon: "/smp.svg", title: "Minecraft SMP PvP Tier List" },
  { id: "Sword", label: "Sword", icon: "/sword.svg", title: "Minecraft Sword PvP Tier List" },
  { id: "Axe", label: "Axe", icon: "/axe.svg", title: "Minecraft Axe PvP Tier List" },
  { id: "Mace", label: "Mace", icon: "/mace.svg", title: "Minecraft Mace PvP Tier List" },
]

const GAMEMODE_IDS = ["Vanilla", "UHC", "Pot", "NethOP", "NethPot", "SMP", "Sword", "Axe", "Mace"]
const FOOTER_COL_1 = ["overall", "UHC", "NethOP", "Sword", "Mace"]
const FOOTER_COL_2 = ["Vanilla", "Pot", "NethPot", "SMP", "Axe"]

const TIER_ROWS = [
  { name: "Tier 1", ht: 60, lt: 45, row: "bg-amber-900/25 text-amber-400", trophy: "text-amber-400" },
  { name: "Tier 2", ht: 30, lt: 20, row: "bg-zinc-600/20 text-zinc-300", trophy: "text-zinc-300" },
  { name: "Tier 3", ht: 10, lt: 6, row: "bg-orange-900/25 text-orange-400", trophy: "text-orange-400" },
  { name: "Tier 4", ht: 4, lt: 3, row: "bg-[#141b26] text-zinc-300", trophy: "" },
  { name: "Tier 5", ht: 2, lt: 1, row: "bg-[#141b26] text-zinc-300", trophy: "" },
]

const TITLE_ROWS = [
  { name: "Combat Grandmaster", min: 400, color: "#fcd34d", width: 100 },
  { name: "Combat Master", min: 250, color: "#fcd34d", width: 80 },
  { name: "Combat Ace", min: 100, color: "#fb7185", width: 50 },
  { name: "Combat Specialist", min: 50, color: "#c4b5fd", width: 33 },
  { name: "Combat Cadet", min: 20, color: "#c4b5fd", width: 22 },
  { name: "Combat Novice", min: 10, color: "#c4b5fd", width: 12 },
  { name: "Rookie", min: 0, color: "#a1a1aa", width: 5 },
]

// Ивенты (меняй даты/текст здесь). Время старта — UTC.
const EVENTS = [
  {
    month: "NOV", day: 14, weekday: "Sat", mode: "Every gamemode", icon: "/overall.svg", format: "1v1", region: "All regions",
    title: "Open Testing Weekend",
    desc: "Extra testers online all weekend in every gamemode, so tier test queues move much faster.",
    time: "05:00 PM", startsAt: Date.UTC(2026, 10, 14, 17, 0), durationH: 48,
  },
  {
    month: "NOV", day: 21, weekday: "Sat", mode: "Pot", icon: "/pot.svg", format: "1v1", region: "NA",
    title: "Pot PvP Ladder Night",
    desc: "Two hours of Pot PvP on a live ladder. Win to climb, lose to drop, and finish as high as you can.",
    time: "06:00 AM", startsAt: Date.UTC(2026, 10, 21, 6, 0), durationH: 2,
  },
  {
    month: "DEC", day: 5, weekday: "Sat", mode: "NethOP", icon: "/nethop.svg", format: "4v4", region: "EU",
    title: "NethOP Team Clash",
    desc: "16 teams of four in full Netherite OP gear. Best-of-5 team fights, single elimination.",
    time: "11:00 PM", startsAt: Date.UTC(2026, 11, 5, 23, 0), durationH: 4,
  },
]

const FAQ_KEYS = [1, 2, 3, 4, 5, 6, 7, 8, 9]

// Общие классы (цвета со скриншотов)
const CARD = "bg-[#121822] border border-[#18202a]"
const SOFT = "bg-[#141b26] border border-[#1b2433]"

function DiscordIcon({ className = "w-3.5 h-3.5" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className}>
      <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />
    </svg>
  )
}

function FlagIcon({ flag, className = "w-5 h-[15px]" }: { flag: string; className?: string }) {
  const [failed, setFailed] = useState(false)
  const cps = Array.from(flag).map((c) => c.codePointAt(0) || 0)
  const code = cps.length === 2 ? String.fromCharCode(...cps.map((c) => c - 0x1f1e6 + 97)) : ""
  if (!code || failed) return <span>{flag}</span>
  return (
    <img
      src={`https://flagcdn.com/w40/${code}.png`}
      alt={code}
      className={`${className} rounded-[2px] object-cover`}
      onError={() => setFailed(true)}
    />
  )
}

export default function Home() {
  const [activeTab, setActiveTab] = useState<TabId>("rankings")
  const [selectedMode, setSelectedMode] = useState<string>("overall")
  const [searchQuery, setSearchQuery] = useState<string>("")
  const [selectedPlayer, setSelectedPlayer] = useState<Player | null>(null)
  const [profilePlayer, setProfilePlayer] = useState<Player | null>(null)
  const [errorText, setErrorText] = useState<string>("")
  const [isInfoOpen, setIsInfoOpen] = useState<boolean>(false)
  const [isModeLoading, setIsModeLoading] = useState<boolean>(false)
  const [infoTab, setInfoTab] = useState<"titles" | "points" | "test" | "kit">("titles")
  const [isDiscordMenuOpen, setIsDiscordMenuOpen] = useState<boolean>(false)
  const [copiedIp, setCopiedIp] = useState<boolean>(false)
  const [openFaq, setOpenFaq] = useState<number | null>(1)
  const [now, setNow] = useState<number | null>(null)
  const [status, setStatus] = useState<{ online: boolean; players?: number; max?: number } | null>(null)

  const [currentLang, setCurrentLang] = useState<string>("Русский")
  const [isLangMenuOpen, setIsLangMenuOpen] = useState<boolean>(false)

  const t = (key: string) => {
    return translations[currentLang]?.[key] || translations["English"][key] || key
  }

  useEffect(() => {
    const savedLang = localStorage.getItem("Incorrect_lang")
    if (savedLang && translations[savedLang]) setCurrentLang(savedLang)
  }, [])

  // Время для обратного отсчёта ивентов
  useEffect(() => {
    setNow(Date.now())
    const id = setInterval(() => setNow(Date.now()), 60_000)
    return () => clearInterval(id)
  }, [])

  // Онлайн сервера
  useEffect(() => {
    let cancelled = false
    fetch(`https://api.mcsrvstat.us/3/${SERVER_IP}`)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled) return
        setStatus({ online: !!d.online, players: d.players?.online, max: d.players?.max })
      })
      .catch(() => {})
    return () => { cancelled = true }
  }, [])

  // Экран «Connecting…» при переключении кита/вкладки
  useEffect(() => {
    if (activeTab !== "rankings") return
    setIsModeLoading(true)
    const id = setTimeout(() => setIsModeLoading(false), 650)
    return () => clearTimeout(id)
  }, [selectedMode, activeTab])

  const ModeLoader = () => (
    <div className="mode-fade flex flex-col items-center justify-center gap-5 py-24 select-none">
      <div className="text-[30px] font-bold tracking-wide text-[#9fb0c8]">Connecting to IncTiers</div>
      <div className="flex items-center gap-1.5">
        {[0, 1, 2, 3, 4].map((i) => (
          <span key={i} className="loader-square" style={{ animationDelay: `${i * 120}ms` }} />
        ))}
      </div>
    </div>
  )

  const changeLanguage = (langName: string) => {
    setCurrentLang(langName)
    localStorage.setItem("Incorrect_lang", langName)
    setIsLangMenuOpen(false)
  }

  // Расчет очков и ранжирование игроков
  const sortedRawPlayers = INITIAL_PLAYERS.filter((p) => !p.banned && !p.restricted && Object.keys(p.tiers || {}).length > 0).map((player) => ({
    ...player,
    points: calculatePlayerPoints(player.tiers),
  })).sort((a, b) => b.points - a.points)

  const rankedPlayers: RankedPlayer[] = sortedRawPlayers.map((player, index) => ({
    ...player,
    rank: index + 1,
  }))

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault()
      const trimmedQuery = searchQuery.trim()
      const foundPlayer = INITIAL_PLAYERS.find(
        (p) => !p.banned && p.username.toLowerCase() === trimmedQuery.toLowerCase()
      )

      if (foundPlayer) {
        setSelectedPlayer(foundPlayer)
        setErrorText("")
        setSearchQuery("")
      } else {
        setErrorText("Игрок не найден")
        setSelectedPlayer(null)
      }
    }
  }

  const copyServerIp = () => {
    navigator.clipboard.writeText(SERVER_IP)
    setCopiedIp(true)
    setTimeout(() => setCopiedIp(false), 2000)
  }

  const goTo = (tab: TabId, mode?: string) => {
    setActiveTab(tab)
    if (mode) setSelectedMode(mode)
    setIsDiscordMenuOpen(false)
    setIsLangMenuOpen(false)
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" })
  }

  const openProfile = (player: Player) => {
    setSelectedPlayer(null)
    setProfilePlayer(player)
    goTo("profile")
  }

  useEffect(() => {
    const handler = (e: Event) => {
      const username = String((e as CustomEvent).detail || "")
      const found = INITIAL_PLAYERS.find((p) => p.username === username)
      if (found) {
        setSelectedPlayer(null)
        setProfilePlayer(found)
        setActiveTab("profile")
        window.scrollTo({ top: 0, behavior: "smooth" })
      }
    }
    window.addEventListener("inctiers:view-profile", handler)
    return () => window.removeEventListener("inctiers:view-profile", handler)
  }, [])

  const openInfoTab = (tab: "titles" | "points" | "test" | "kit") => {
    goTo("rankings", "overall")
    setInfoTab(tab)
    setIsInfoOpen(true)
  }

  const openInfo = () => {
    goTo("rankings", "overall")
    setInfoTab("titles")
    setIsInfoOpen(true)
  }

  const scrollToSection = (id: string) => {
    goTo("home")
    setTimeout(() => document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" }), 80)
  }

  const scrollToTierTest = () => {
    document.getElementById("tier-test")?.scrollIntoView({ behavior: "smooth", block: "center" })
  }

  const modeById = (id: string) => MODES.find((m) => m.id === id)
  const activeLangFlag = languages.find((l) => l.name === currentLang)?.flag || "🇷🇺"

  const eventStatus = (startsAt: number, durationH: number) => {
    if (now === null) return null
    const end = startsAt + durationH * 3600_000
    if (now >= startsAt && now < end) return { live: true, text: "Live now" }
    if (now >= end) return { live: false, text: "Ended" }
    const diff = startsAt - now
    const d = Math.floor(diff / 86_400_000)
    const h = Math.floor((diff % 86_400_000) / 3_600_000)
    return { live: false, text: d > 0 ? `Starts in ${d}d ${h}h` : `Starts in ${h}h ${Math.floor((diff % 3_600_000) / 60_000)}m` }
  }

  // ---------- Переиспользуемые куски ----------

  const IpPill = ({ small = false }: { small?: boolean }) => (
    <div className={`flex items-center gap-2 bg-[#161d2a] border border-[#1f293a] rounded-lg ${small ? "px-2 h-[22px] text-[11px]" : "px-3.5 py-2.5 text-sm"} font-bold text-white w-fit`}>
      <span>{SERVER_IP}</span>
      <button onClick={copyServerIp} className="text-zinc-400 hover:text-white cursor-pointer" aria-label="Copy IP">
        {copiedIp ? <Check className={small ? "w-3 h-3" : "w-4 h-4"} /> : <Copy className={small ? "w-3 h-3" : "w-4 h-4"} />}
      </button>
    </div>
  )

  const ServerBadge = () => (
    <div className="flex items-center gap-2.5">
      <img src="/overall.svg" alt="" className="w-11 h-11 object-contain" />
      <div className="flex flex-col gap-1">
        <div className="text-[9px] tracking-wider text-zinc-400 uppercase leading-none">{t("serverIpLabel")}</div>
        <div className="flex items-center gap-1.5">
          <IpPill small />
          <a href={DISCORD_URL} target="_blank" rel="noreferrer" className="w-[22px] h-[22px] rounded-md bg-[#2f5bff] hover:bg-[#4a70ff] flex items-center justify-center text-white transition">
            <DiscordIcon className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </div>
  )

  const INFO_TABS = [
    { id: "titles", label: "Titles" },
    { id: "points", label: "Points" },
    { id: "test", label: "Tier Test" },
    { id: "kit", label: "Testing Kit" },
  ] as const

  const TITLE_ICONS: Record<string, string> = {
    "Combat Grandmaster": "/combat_grandmaster.webp",
    "Combat Master": "/combat_master.webp",
    "Combat Ace": "/combat_ace.webp",
    "Combat Specialist": "/combat_specialist.svg",
    "Combat Cadet": "/combat_cadet.svg",
    "Combat Novice": "/combat_novice.svg",
    Rookie: "/rookie.svg",
  }
  const TIER_CHIP: string[] = [
    "bg-amber-500/15 text-amber-400 border-amber-500/40",
    "bg-zinc-500/15 text-zinc-300 border-zinc-500/40",
    "bg-orange-500/15 text-orange-400 border-orange-500/40",
    "bg-zinc-700/30 text-zinc-300 border-zinc-600/50",
    "bg-zinc-700/30 text-zinc-300 border-zinc-600/50",
  ]

  const InfoPanel = () => {
    const modeTitle = modeById(selectedMode)?.label
    const kitName = selectedMode !== "overall" && selectedMode !== "LTMs" ? modeTitle : "a gamemode"
    return (
      <>
        <div className="fixed inset-0 z-40" onClick={() => setIsInfoOpen(false)} />
        <div className="drop-in absolute right-0 top-full mt-2 w-[300px] z-50 bg-[#0b1019] border border-[#1a2332] rounded-2xl p-2 shadow-2xl">
          <div className="grid grid-cols-4 gap-1 bg-[#121926] rounded-xl p-1">
            {INFO_TABS.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setInfoTab(tab.id)}
                className={`py-1.5 rounded-lg text-[11px] font-semibold transition cursor-pointer border ${
                  infoTab === tab.id ? "text-white border-zinc-500 bg-[#1a2333]" : "text-zinc-400 border-transparent hover:text-white"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="px-3 pt-3 pb-2 text-white">
            {infoTab === "titles" && (
              <>
                <div className="text-xs font-bold mb-3">How to obtain Achievement Titles</div>
                <div className="flex flex-col gap-2.5">
                  {TITLE_ROWS.map((row) => (
                    <div key={row.name} className="flex items-start gap-2">
                      <img src={TITLE_ICONS[row.name]} alt="" className="w-4 h-4 mt-0.5 object-contain" />
                      <div>
                        <div className="text-[13px] font-medium leading-tight" style={{ color: row.color }}>{row.name}</div>
                        <div className="text-[10px] text-zinc-400 leading-tight mt-0.5">
                          {row.min > 0 ? `Obtained ${row.min}+ total points.` : "Starting rank for players with less than 10 points."}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {infoTab === "points" && (
              <>
                <div className="text-xs font-bold mb-3">How ranking points are calculated</div>
                <div className="flex flex-col gap-3">
                  {TIER_ROWS.map((row, i) => (
                    <div key={row.name}>
                      <div className="flex items-center gap-1.5 text-[13px] font-medium mb-1.5">
                        {i < 3 && <img src={`/tier_${i + 1}.svg`} alt="" className="w-4 h-4 object-contain" />}
                        <span className={i === 0 ? "text-amber-400" : i === 2 ? "text-orange-400" : "text-zinc-300"}>{row.name}</span>
                      </div>
                      <div className="flex gap-1.5">
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold ${TIER_CHIP[i]}`}>
                          <ChevronsUp className="w-3 h-3" /> {row.ht} {row.ht === 1 ? "Point" : "Points"}
                        </span>
                        <span className={`flex items-center gap-1 px-2 py-1 rounded-md border text-[11px] font-semibold ${TIER_CHIP[i]} opacity-80`}>
                          <ChevronUp className="w-3 h-3" /> {row.lt} {row.lt === 1 ? "Point" : "Points"}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}

            {infoTab === "test" && (
              <div className="text-[12px] text-zinc-300 leading-relaxed flex flex-col gap-3">
                <div className="text-xs font-bold text-white">How to get Tier Tested</div>
                <p>
                  To get tier tested in {kitName}, join <b className="text-white">{SERVER_IP}</b> and type <b className="text-white">/tiertest</b>.
                </p>
                <p>Choose your gamemode, pick your region and you'll join the testing queue. Your position is shown on screen.</p>
                <p>When a tester in your region is free, you're teleported to a private arena with the official kit (see Testing Kit).</p>
                <p>Fight your tester. Once the test is over, your tier is added to your profile.</p>
                <p className="text-white">Good luck!</p>
              </div>
            )}

            {infoTab === "kit" && (
              <div className="flex items-center justify-center py-4">
                <img
                  src="/bring-your-own.png"
                  alt="Bring Your Own"
                  className="w-[200px] h-[200px] object-contain"
                  onError={(e) => {
                    ;(e.target as HTMLElement).replaceWith(Object.assign(document.createElement("div"), { className: "text-sm text-zinc-400 text-center py-10", textContent: "Bring your own kit!" }))
                  }}
                />
              </div>
            )}
          </div>
        </div>
      </>
    )
  }

  const CardHeader = ({ title, subtitle }: { title: string; subtitle?: string }) => (
    <div className="flex flex-wrap items-start justify-between gap-4 mb-5">
      <div>
        <h1 className="text-[22px] leading-tight font-bold text-white">{title}</h1>
        {subtitle && <p className="text-[11px] text-zinc-400 mt-1">{subtitle}</p>}
      </div>
      <div className="flex items-center gap-5">
        <div className="relative">
          <button
            onClick={() => setIsInfoOpen(!isInfoOpen)}
            className="flex items-center gap-2 bg-[#141b26] border border-[#18202a] hover:bg-[#1b2434] text-white text-xs font-semibold px-3 h-8 rounded-lg transition cursor-pointer"
          >
            <Info className="w-4 h-4" />
            <span>{t("information")}</span>
          </button>
          {isInfoOpen && InfoPanel()}
        </div>
        <ServerBadge />
      </div>
    </div>
  )

  const PageHeading = ({ children, action }: { children: ReactNode; action?: ReactNode }) => (
    <div className="flex items-end justify-between">
      <h2 className="text-xl font-extrabold text-white tracking-tight">{children}</h2>
      {action}
    </div>
  )

  const EventCard = ({ ev }: { ev: (typeof EVENTS)[number] }) => {
    const st = eventStatus(ev.startsAt, ev.durationH)
    return (
      <button
        onClick={() => goTo("events")}
        className={`${CARD} rounded-2xl flex overflow-hidden text-left hover:border-[#243045] transition cursor-pointer`}
      >
        <div className="w-[86px] shrink-0 bg-[#0b1018] flex flex-col items-center justify-center py-4">
          <span className="text-[10px] font-bold text-amber-400 tracking-wider">{ev.month}</span>
          <span className="text-3xl font-extrabold text-white leading-tight">{ev.day}</span>
          <span className="text-[10px] text-zinc-400">{ev.weekday}</span>
        </div>
        <div className="p-4 flex flex-col gap-1.5 min-w-0">
          <div className="flex items-center gap-1.5 text-[10px] text-zinc-300">
            <img src={ev.icon} alt="" className="w-3.5 h-3.5 object-contain" />
            <span>{ev.mode}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-400">{ev.format}</span>
            <span className="text-zinc-600">·</span>
            <span className="text-zinc-400">{ev.region}</span>
          </div>
          <div className="text-[15px] font-bold text-white">{ev.title}</div>
          <p className="text-xs text-zinc-400 leading-relaxed line-clamp-2">{ev.desc}</p>
          <div className="flex items-center gap-2 text-[11px] mt-1">
            <span className="font-bold text-white">{ev.time}</span>
            {st && <span className={st.live ? "text-emerald-400 font-semibold" : "text-zinc-400"}>{st.text}</span>}
          </div>
        </div>
      </button>
    )
  }

  const navItem = (
    key: string,
    Icon: ComponentType<{ className?: string }>,
    label: string,
    active: boolean,
    onClick: () => void
  ) => (
    <button
      key={key}
      onClick={onClick}
      className={`group relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 hover:bg-white/5 ${
        active ? "text-white" : "text-zinc-400 hover:text-white"
      }`}
    >
      <Icon className="w-[18px] h-[18px] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110" />
      <span>{label}</span>
      <span
        className={`absolute left-3 right-3 -bottom-0.5 h-0.5 rounded-full bg-white origin-center transition-transform duration-300 ${
          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
        }`}
      />
    </button>
  )

  const MaxW = "mx-auto w-full max-w-[1600px] px-[30px]"

  return (
    <main className="min-h-screen bg-[#10161d] text-white flex flex-col w-full">
      <style jsx global>{`
        @keyframes modeFade {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: none; }
        }
        .mode-fade { animation: modeFade 0.35s cubic-bezier(0.22, 1, 0.36, 1) both; }
        @keyframes dropIn {
          from { opacity: 0; transform: translateY(-6px) scale(0.98); }
          to { opacity: 1; transform: none; }
        }
        .drop-in { animation: dropIn 0.18s ease-out both; transform-origin: top; }
        @keyframes loaderBlink {
          0%, 100% { opacity: 0.25; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
        .loader-square {
          width: 14px;
          height: 14px;
          border-radius: 2px;
          background: #fff;
          animation: loaderBlink 1s ease-in-out infinite;
        }
        @keyframes lineGrow { from { transform: scaleX(0); } to { transform: scaleX(1); } }
        .sip-line { transform-origin: left; animation: lineGrow 0.6s 0.2s ease-out both; }
        @keyframes tabPop {
          from { opacity: 0.6; transform: translateY(4px); }
          to { opacity: 1; transform: translateY(0); }
        }
      `}</style>
      <div className={`${MaxW} pt-6 flex flex-col gap-10`}>

        {/* ===== ШАПКА ===== */}
        <header className="grid grid-cols-[auto_1fr_auto] md:grid-cols-[1fr_auto_1fr] items-center gap-4 bg-[#121822] border border-[#18202a] rounded-[20px] px-5 h-[57px] relative z-40">
          <button onClick={() => goTo("home")} className="flex items-center cursor-pointer w-fit">
            <img src="/logo.png" alt="IncTiers Logo" className="h-9 w-auto object-contain" />
          </button>

          <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
            {navItem("home", HomeIcon, t("home"), activeTab === "home", () => goTo("home"))}
            {navItem("rankings", Trophy, t("rankings"), activeTab === "rankings", () => goTo("rankings"))}

            <div className="relative">
              <button
                onClick={() => setIsDiscordMenuOpen(!isDiscordMenuOpen)}
                className={`group relative flex items-center gap-2 px-3 py-2 rounded-xl transition-all duration-200 cursor-pointer active:scale-95 hover:bg-white/5 ${
                  isDiscordMenuOpen ? "text-white bg-white/5" : "text-zinc-400 hover:text-white"
                }`}
              >
                <Gamepad2 className="w-[18px] h-[18px] transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-110" />
                <span>{t("discords")}</span>
                <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${isDiscordMenuOpen ? "rotate-180" : ""}`} />
              </button>
              {isDiscordMenuOpen && (
                <div className="drop-in absolute left-0 top-full mt-2 w-[240px] bg-[#0f1620] border border-[#1a2332] rounded-xl shadow-2xl z-50 p-2 flex flex-col gap-1 text-left">
                  {DISCORD_LINKS.map((d) => (
                    <a
                      key={d.label}
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => setIsDiscordMenuOpen(false)}
                      className="group/item flex items-center gap-3 p-1.5 rounded-lg hover:bg-white/5 transition-colors"
                    >
                      <span className="w-9 h-9 rounded-lg bg-[#2f5bff]/15 border border-[#2f5bff]/30 group-hover/item:bg-[#2f5bff]/25 flex items-center justify-center text-[#7c97ff] transition-colors">
                        <DiscordIcon className="w-4 h-4 transition-transform duration-200 group-hover/item:scale-110" />
                      </span>
                      <span className="flex-1 text-sm font-semibold text-zinc-300 group-hover/item:text-white transition-colors">{d.label}</span>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-500 group-hover/item:text-zinc-300 transition-colors" />
                    </a>
                  ))}
                </div>
              )}
            </div>

            {navItem("server-ip", Server, t("serverIp"), activeTab === "server-ip", () => goTo("server-ip"))}
            {navItem("events", Calendar, t("events"), activeTab === "events", () => goTo("events"))}
          </nav>

          <div className="flex items-center justify-end gap-3">
            <div className="relative">
              <button
                onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                className="flex items-center leading-none cursor-pointer hover:scale-110 active:scale-95 transition-transform duration-200"
                aria-label="Language"
              >
                <FlagIcon flag={activeLangFlag} />
              </button>
              {isLangMenuOpen && (
                <div className="drop-in absolute right-0 top-full mt-3 w-72 bg-[#121822] border border-[#18202a] rounded-2xl shadow-2xl overflow-hidden z-50 p-3 grid grid-cols-2 gap-1.5">
                  <div className="col-span-2 text-[10px] font-bold text-zinc-500 uppercase px-2 pb-1 tracking-wider">
                    Язык / Language
                  </div>
                  {languages.map((lang) => {
                    const isSelected = currentLang === lang.name
                    return (
                      <button
                        key={lang.name}
                        onClick={() => changeLanguage(lang.name)}
                        className={`flex items-center justify-between px-3 py-2 rounded-xl text-xs font-medium cursor-pointer transition ${
                          isSelected ? "bg-zinc-800 text-white border border-zinc-700" : "hover:bg-zinc-800/50 text-zinc-400 hover:text-zinc-200 border border-transparent"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <FlagIcon flag={lang.flag} />
                          <span>{lang.name}</span>
                        </div>
                        {isSelected && <Check className="w-3.5 h-3.5 text-amber-400" />}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="relative w-40 sm:w-[247px]">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500 pointer-events-none" />
              <input
                type="text"
                placeholder={t("searchPlaceholder")}
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value)
                  if (errorText) setErrorText("")
                }}
                onKeyDown={handleKeyDown}
                className="w-full bg-[#171d29] border border-transparent focus:border-amber-500/60 rounded-2xl pl-9 pr-9 py-2.5 text-xs placeholder-zinc-500 focus:outline-none transition-colors"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-zinc-400 bg-[#121822] px-1.5 py-0.5 rounded">/</span>
              {errorText && <span className="absolute -bottom-5 left-1 text-[10px] text-red-400 font-medium">{errorText}</span>}
            </div>
          </div>
        </header>

        {/* ===== HOME ===== */}
        {activeTab === "home" && (
          <div className="flex flex-col gap-12">
            {/* Hero + Top players */}
            <section className={`${CARD} rounded-3xl overflow-hidden flex flex-col`}>
              <div className="grid grid-cols-1 lg:grid-cols-2">
              <div className="p-10 flex flex-col justify-center gap-6 bg-gradient-to-br from-[#121923] to-[#121822]">
                <img src="/logo.png" alt="IncTiers Logo" className="h-20 w-auto object-contain self-start" />
                <div>
                  <h2 className="text-3xl font-extrabold tracking-tight mb-3">{t("heroTitle")}</h2>
                  <p className="text-zinc-400 text-sm leading-relaxed max-w-md">{t("heroDesc")}</p>
                </div>
                <div className="flex flex-wrap gap-3">
                  <button
                    onClick={() => goTo("rankings", "overall")}
                    className="flex items-center gap-2 bg-[#f4f4f5] hover:bg-white text-black font-bold px-5 py-3 rounded-xl transition text-xs cursor-pointer"
                  >
                    <span>{t("viewRankings")}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    onClick={scrollToTierTest}
                    className="bg-[#1a2230] hover:bg-[#222c3e] text-white font-semibold px-5 py-3 rounded-xl transition text-xs cursor-pointer"
                  >
                    {t("getTierTested")}
                  </button>
                </div>
              </div>

              <div className="p-6 lg:border-l border-[#18202a] flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-[11px] font-bold tracking-wider text-zinc-300">
                    <Trophy className="w-3.5 h-3.5 text-amber-400" />
                    <span>{t("topPlayers")}</span>
                  </div>
                  <button onClick={() => goTo("rankings", "overall")} className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer transition">
                    {t("fullLeaderboard")} <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
                <RankingTable players={rankedPlayers.slice(0, 3)} selectedMode="overall" compact />
              </div>
              </div>

              {/* Server bar (внутри карточки, как на MCTiers) */}
              <div className="border-t border-[#18202a] px-6 py-5 flex flex-wrap items-center gap-x-10 gap-y-4 bg-gradient-to-r from-transparent to-[#0f1827]/60">
                <div className="flex items-center gap-4">
                  <img src="/overall.svg" alt="" className="w-11 h-11 object-contain" />
                  <div className="flex flex-col gap-1.5">
                    <div className="text-[10px] tracking-wider text-zinc-400 uppercase leading-none">{t("serverIpLabel")}</div>
                    <div className="flex items-center gap-4 bg-[#1b2536] rounded-xl pl-5 pr-2.5 py-2.5 w-fit">
                      <span className="text-[19px] font-bold tracking-wide text-white">{SERVER_IP}</span>
                      <button
                        onClick={copyServerIp}
                        className="w-7 h-7 rounded-md bg-[#141c2a] flex items-center justify-center text-zinc-300 hover:text-white transition cursor-pointer"
                        aria-label="Copy IP"
                      >
                        {copiedIp ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <div className="flex items-center gap-2 text-[15px] font-bold text-white">
                    <span className={`w-2.5 h-2.5 rounded-full ${status ? (status.online ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.7)]" : "bg-red-500") : "bg-zinc-600"}`} />
                    {status ? (status.online ? t("online") : t("offline")) : "…"}
                  </div>
                  {status?.online && status.players !== undefined && (
                    <div className="text-zinc-400 text-xs">
                      {status.players.toLocaleString()} / {(status.max ?? 0).toLocaleString()} {t("playersOnline")}
                    </div>
                  )}
                </div>
                <div className="text-xs text-zinc-400">{VERSIONS}</div>
                <button onClick={() => goTo("server-ip")} className="group ml-auto text-xs text-zinc-400 hover:text-white flex items-center gap-1.5 cursor-pointer transition">
                  {t("serverIp")} <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" />
                </button>
              </div>
            </section>

            {/* Gamemodes */}
            <section className="flex flex-col gap-5">
              <PageHeading>{t("gamemodes")}</PageHeading>
              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                {GAMEMODE_IDS.map((id) => {
                  const m = modeById(id)!
                  return (
                    <button
                      key={id}
                      onClick={() => goTo("rankings", id)}
                      className={`${CARD} rounded-2xl py-5 flex flex-col items-center gap-3 hover:border-[#2a3750] hover:-translate-y-0.5 transition cursor-pointer`}
                    >
                      <div className="w-14 h-14 rounded-xl bg-[#0b1018] border border-[#18202a] flex items-center justify-center">
                        <img src={m.icon} alt={m.label} className="w-8 h-8 object-contain" />
                      </div>
                      <span className="text-xs font-bold text-zinc-200">{m.label}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            {/* Get tier tested */}
            <section id="tier-test" className={`${CARD} rounded-3xl p-10 grid grid-cols-1 lg:grid-cols-2 gap-10 bg-gradient-to-br from-[#101722] to-[#14161b]`}>
              <div className="flex flex-col justify-center gap-4">
                <h2 className="text-2xl font-extrabold">{t("getTierTestedTitle")}</h2>
                <p className="text-sm text-zinc-400 leading-relaxed max-w-sm">{t("getTierTestedDesc")}</p>
                <div className="flex flex-wrap items-center gap-3 mt-2">
                  <IpPill />
                  <button onClick={openInfo} className="flex items-center gap-1.5 bg-[#1a2230] hover:bg-[#222c3e] text-white text-xs font-semibold px-4 py-2.5 rounded-lg transition cursor-pointer">
                    {t("learnMore")} <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
              <ol className="flex flex-col">
                {[1, 2, 3, 4, 5].map((n) => (
                  <li key={n} className="relative flex items-center gap-4 pb-5 last:pb-0 min-h-[52px]">
                    {n < 5 && <span className="absolute left-[17px] top-9 bottom-0 w-px bg-zinc-700/60" />}
                    <span className={`z-10 w-9 h-9 shrink-0 rounded-full flex items-center justify-center text-xs font-bold ${n === 5 ? "bg-amber-500/15 text-amber-400 border border-amber-500/70" : "bg-[#1a2230] text-white"}`}>
                      {n}
                    </span>
                    <p className="text-[13px] text-zinc-300">
                      {n === 1 && (<>{t("step1Pre")} <b className="text-white">{SERVER_IP}</b> {t("step1Post")}</>)}
                      {n === 2 && (<>{t("step2Pre")} <b className="text-white">/tiertest</b> {t("step2Post")}</>)}
                      {n === 3 && t("step3")}
                      {n === 4 && t("step4")}
                      {n === 5 && t("step5")}
                    </p>
                  </li>
                ))}
              </ol>
            </section>

            {/* Tiers and points + Titles */}
            <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className={`${CARD} rounded-3xl p-8 flex flex-col gap-6`}>
                <div>
                  <h3 className="text-[26px] leading-tight font-bold">{t("tiersAndPoints")}</h3>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">
                    {t("tiersAndPointsDesc").split(/(High|Low)/).map((part: string, i: number) =>
                      part === "High" || part === "Low" ? <b key={i} className="text-white">{part}</b> : part
                    )}
                  </p>
                </div>
                <div className="flex flex-col gap-[7px]">
                  {[
                    { bg: "bg-[#4a3a17]", text: "text-[#f5b73b]", trophy: "text-[#f5b73b] fill-[#f5b73b]", chip: "text-[#f5c542]" },
                    { bg: "bg-[#2e3543]", text: "text-[#c9d1dd]", trophy: "text-[#cbd5e1] fill-[#cbd5e1]", chip: "text-[#d6dde8]" },
                    { bg: "bg-[#3b2a1d]", text: "text-[#e0883a]", trophy: "text-[#e0883a] fill-[#e0883a]", chip: "text-[#e8944a]" },
                    { bg: "bg-[#131a26]", text: "text-[#c5cddb]", trophy: "", chip: "text-[#c5cddb]" },
                    { bg: "bg-[#131a26]", text: "text-[#c5cddb]", trophy: "", chip: "text-[#c5cddb]" },
                  ].map((style, i) => {
                    const row = TIER_ROWS[i]
                    return (
                      <div key={row.name} className={`flex items-center justify-between rounded-xl px-4 h-[44px] transition-transform duration-200 hover:translate-x-0.5 ${style.bg}`}>
                        <div className={`flex items-center gap-2.5 text-[16px] font-semibold ${style.text}`}>
                          {style.trophy ? <Trophy className={`w-5 h-5 ${style.trophy}`} /> : <span className="w-5" />}
                          <span>{row.name}</span>
                        </div>
                        <div className={`flex items-center gap-2 text-[11px] font-semibold ${style.chip}`}>
                          <span className="flex items-center gap-1 bg-black/30 rounded-full px-3 py-1.5">
                            <ChevronsUp className="w-3 h-3" /> HT{i + 1} · {row.ht} {t("pts")}
                          </span>
                          <span className="flex items-center gap-1 bg-black/30 rounded-full px-3 py-1.5">
                            <ChevronUp className="w-3 h-3" /> LT{i + 1} · {row.lt} {t("pts")}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className={`${CARD} rounded-3xl p-8 flex flex-col gap-6`}>
                <div>
                  <h3 className="text-[26px] leading-tight font-bold">{t("titles")}</h3>
                  <p className="text-sm text-zinc-400 mt-2 leading-relaxed">{t("titlesDesc")}</p>
                </div>
                <div className="flex flex-col gap-[14px]">
                  {TITLE_ROWS.map((row) => (
                    <div key={row.name} className="flex items-center gap-4">
                      <img src={TITLE_ICONS[row.name]} alt="" className="w-[30px] h-[30px] object-contain shrink-0" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[15px] font-semibold" style={{ color: row.color }}>{row.name}</span>
                          <span className="text-zinc-400 text-xs">
                            {row.min === 0 ? `${t("under")} 10 ${t("pointsWord")}` : `${row.min}+ ${t("pointsWord")}`}
                          </span>
                        </div>
                        <div className="h-[5px] bg-[#0a0e15] rounded-full mt-1.5 overflow-hidden">
                          <div className="h-full rounded-full" style={{ width: `${row.width}%`, backgroundColor: row.color }} />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* Upcoming events */}
            <section className="flex flex-col gap-5">
              <PageHeading
                action={
                  <button onClick={() => goTo("events")} className="text-[11px] text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer transition">
                    {t("allEvents")} <ArrowRight className="w-3 h-3" />
                  </button>
                }
              >
                {t("upcomingEvents")}
              </PageHeading>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {EVENTS.map((ev) => <EventCard key={ev.title} ev={ev} />)}
              </div>
            </section>

            {/* FAQ */}
            <section id="faq" className="flex flex-col gap-4 scroll-mt-6">
              <div>
                <h2 className="text-[26px] leading-tight font-bold">{t("faqTitle")}</h2>
                <p className="text-sm text-zinc-400 mt-1.5">{t("faqDesc")}</p>
              </div>
              <div className={`${CARD} rounded-2xl overflow-hidden divide-y divide-[#18202a]`}>
                {FAQ_KEYS.map((n) => {
                  const open = openFaq === n
                  return (
                    <div key={n} className={`relative transition-colors duration-300 ${open ? "bg-[#121923]" : "hover:bg-white/[0.02]"}`}>
                      <span className={`absolute left-0 top-0 bottom-0 w-0.5 bg-amber-400 origin-center transition-transform duration-300 ${open ? "scale-y-100" : "scale-y-0"}`} />
                      <button
                        onClick={() => setOpenFaq(open ? null : n)}
                        className="w-full flex items-center gap-5 px-6 h-[66px] text-left cursor-pointer"
                      >
                        <span className={`text-[13px] w-5 transition-colors duration-300 ${open ? "text-amber-400" : "text-zinc-400"}`}>{String(n).padStart(2, "0")}</span>
                        <span className="flex-1 text-[16px] font-semibold text-[#e5e9f0]">{t(`faq${n}q`)}</span>
                        <span className={`w-[30px] h-[30px] rounded-lg flex items-center justify-center transition-colors duration-300 ${open ? "bg-amber-500/15 text-amber-400" : "bg-[#1a2434] text-zinc-300"}`}>
                          <Plus className={`w-4 h-4 transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
                        </span>
                      </button>
                      <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                        <div className="overflow-hidden">
                          <div className="px-6 pb-6 pl-[68px] max-w-3xl">
                            <p className="text-[14px] text-zinc-400 leading-relaxed">{t(`faq${n}a`)}</p>
                            <button onClick={openInfo} className="group mt-3 text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1 cursor-pointer">
                              {t("learnMore")} <ArrowRight className="w-3 h-3 transition-transform group-hover:translate-x-0.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>
          </div>
        )}

        {/* ===== RANKINGS ===== */}
        {activeTab === "rankings" && (
          <div className="flex flex-col">
            {/* Вкладки режимов */}
            <div className="flex items-end gap-1 overflow-x-auto scrollbar-none relative z-10">
              {MODES.map((mode) => {
                const isActive = selectedMode === mode.id
                return (
                  <button
                    key={mode.id}
                    onClick={() => setSelectedMode(mode.id)}
                    className={`w-[100px] h-[53px] shrink-0 flex flex-col items-center justify-center gap-0.5 rounded-t-[16px] border border-b-0 transition-all duration-300 ease-out cursor-pointer ${
                      isActive
                        ? "bg-[#171f2a] border-[#18202a] text-white border-b-2 border-b-white"
                        : "bg-[#10161d] border-[#18202a] text-zinc-500 hover:text-zinc-300 hover:bg-[#141b26]"
                    }`}
                  >
                    <img src={mode.icon} alt={mode.label} className={`w-6 h-6 object-contain ${isActive ? "" : "opacity-50"}`} />
                    <span className="text-[13px] font-semibold leading-4">{mode.label}</span>
                  </button>
                )
              })}
            </div>

            {/* Контент режима */}
            <div className={`${CARD} rounded-3xl rounded-tl-none px-[30px] pt-[22px] pb-[30px] -mt-px`}>
              {selectedMode === "overall" && (
                <>
                  <CardHeader
                    title={t("overallTitle")}
                    subtitle={`${rankedPlayers.length.toLocaleString()} ${t("playersRanked")}`}
                  />
                  {isModeLoading ? ModeLoader() : (
                    <div key="overall" className="mode-fade">
                      <RankingTable players={rankedPlayers} selectedMode={selectedMode} />
                    </div>
                  )}
                </>
              )}

              {selectedMode === "LTMs" && (
                <>
                  <CardHeader title={t("ltmTitle")} />
                  {isModeLoading ? ModeLoader() : (<>
                  <div className="mode-fade py-8 text-center flex flex-col items-center gap-3">
                    <h2 className="text-xl font-bold text-white">{t("ltmComing")}</h2>
                    <p className="text-sm text-zinc-400 max-w-xl leading-relaxed">{t("ltmDesc")}</p>
                  </div>
                  <div className="h-16" />
                  </>)}
                </>
              )}

              {selectedMode !== "overall" && selectedMode !== "LTMs" && (
                <>
                  <CardHeader title={modeById(selectedMode)?.title || selectedMode} subtitle={t("tierRange")} />
                  {isModeLoading ? ModeLoader() : (
                    <div key={selectedMode} className="mode-fade">
                      <KitTier selectedKit={selectedMode} />
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

{/* ===== SERVER IP ===== */}
        {activeTab === "server-ip" && (
          <div className="flex flex-col gap-10 pb-4">
            {/* Верхний баннер с IP и статусом сервера */}
            <section className={`${CARD} mode-fade rounded-3xl p-8 md:p-10 bg-gradient-to-br from-[#131924] via-[#121822] to-[#121822] flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8`}>
              <div className="flex flex-col gap-5 max-w-xl">
                <div className="flex items-center gap-2.5 text-[11px] font-bold tracking-widest text-amber-400 uppercase">
                  <span className="w-4 h-[2px] bg-amber-400 inline-block sip-line" />
                  <span>{t("sipEyebrow")}</span>
                </div>
                <h1 className="text-4xl md:text-[42px] font-extrabold text-white tracking-tight leading-none">
                  {t("sipTitle")}
                </h1>
                <p className="text-sm text-zinc-400 leading-relaxed">
                  {t("sipDesc1")}<span className="text-white font-bold">{SERVER_IP}</span>{t("sipDesc2")}
                </p>
                <div className="pt-1 transition-transform duration-200 hover:scale-[1.02] origin-left w-fit">
                  <IpPill />
                </div>
              </div>

              {/* Правая карточка SERVER STATUS */}
              <div className="group bg-[#0b1018] border border-[#18202a] hover:border-[#2a364a] rounded-2xl px-6 py-5 flex items-center gap-5 w-full lg:w-auto lg:min-w-[340px] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-xl hover:shadow-black/30">
                <div className="w-16 h-16 rounded-2xl bg-amber-500/15 flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3">
                  <Trophy className="w-9 h-9 text-amber-400" />
                </div>
                <div className="flex flex-col gap-1">
                  <div className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">
                    {t("sipStatus")}
                  </div>
                  <div className="flex items-center gap-2 text-lg font-extrabold text-white">
                    <span className="relative flex w-2.5 h-2.5">
                      <span className={`absolute inline-flex h-full w-full rounded-full opacity-60 animate-ping ${status ? (status.online ? "bg-emerald-500" : "bg-red-500") : "bg-emerald-500"}`} />
                      <span className={`relative inline-flex w-2.5 h-2.5 rounded-full ${status ? (status.online ? "bg-emerald-500" : "bg-red-500") : "bg-emerald-500"}`} />
                    </span>
                    <span>{status ? (status.online ? t("online") : t("offline")) : t("online")}</span>
                  </div>
                  <div className="text-xs text-zinc-400">
                    {status?.online && status.players !== undefined
                      ? `${status.players.toLocaleString()} / ${(status.max ?? 10000).toLocaleString()} ${t("playersOnline")}`
                      : `2,583 / 10,000 ${t("playersOnline")}`}
                  </div>
                </div>
              </div>
            </section>

            {/* 4 карточки характеристик */}
            <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: t("serverAddress"), value: SERVER_IP },
                { label: t("javaEdition"), value: "1.21 - 26.3" },
                { label: t("bedrockEdition"), value: `${t("sipPort")} 19132` },
                { label: t("sipTierTests"), value: "/tiertest" },
              ].map((c, i) => (
                <div
                  key={c.label}
                  className={`${CARD} mode-fade rounded-2xl px-6 py-5 flex flex-col gap-1.5 transition-all duration-300 hover:-translate-y-1 hover:border-[#2a364a] hover:bg-[#141b26] hover:shadow-lg hover:shadow-black/20`}
                  style={{ animationDelay: `${80 + i * 70}ms` }}
                >
                  <span className="text-[10px] font-bold tracking-wider text-zinc-400 uppercase">{c.label}</span>
                  <span className="text-base font-extrabold text-white">{c.value}</span>
                </div>
              ))}
            </section>

            {/* Инструкции: How to join */}
            <section className="flex flex-col gap-5 mode-fade" style={{ animationDelay: "200ms" }}>
              <PageHeading>{t("sipHowTo")}</PageHeading>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {[
                  {
                    key: "java",
                    icon: "/vanilla.svg",
                    title: "Java Edition",
                    steps: [
                      <span key="1">{t("sipJ1")}</span>,
                      <span key="2">{t("sipJ2")}</span>,
                      <span key="3">{t("sipJ3a")}<b className="text-white">{SERVER_IP}</b>{t("sipJ3b")}</span>,
                      <span key="4">{t("sipJ4")}</span>,
                    ],
                  },
                  {
                    key: "bedrock",
                    icon: "/smp.svg",
                    title: "Bedrock Edition",
                    steps: [
                      <span key="1">{t("sipB1")}</span>,
                      <span key="2">{t("sipB2")}</span>,
                      <span key="3">{t("sipB3a")}<b className="text-white">{SERVER_IP}</b>{t("sipB3b")}<b className="text-white">19132</b>{t("sipB3c")}</span>,
                      <span key="4">{t("sipB4")}</span>,
                    ],
                  },
                ].map((card, ci) => (
                  <div
                    key={card.key}
                    className={`${CARD} group/card mode-fade rounded-2xl p-7 flex flex-col gap-5 transition-all duration-300 hover:border-[#2a364a] hover:-translate-y-0.5`}
                    style={{ animationDelay: `${260 + ci * 90}ms` }}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-[#161d2a] border border-[#1f293a] flex items-center justify-center transition-transform duration-300 group-hover/card:scale-110 group-hover/card:-rotate-6">
                        <img src={card.icon} alt={card.title} className="w-5 h-5 object-contain" />
                      </div>
                      <h3 className="text-base font-extrabold text-white">{card.title}</h3>
                    </div>
                    <ol className="flex flex-col gap-3.5 text-[13px] text-zinc-400">
                      {card.steps.map((step, i) => (
                        <li
                          key={i}
                          className="group/step flex items-center gap-3.5 mode-fade transition-colors duration-200 hover:text-zinc-200"
                          style={{ animationDelay: `${340 + ci * 90 + i * 70}ms` }}
                        >
                          <span className="w-6 h-6 rounded-md bg-[#1a2230] text-zinc-200 font-bold text-xs flex items-center justify-center shrink-0 transition-all duration-200 group-hover/step:bg-amber-500/20 group-hover/step:text-amber-400 group-hover/step:scale-110">
                            {i + 1}
                          </span>
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                ))}
              </div>
            </section>

            {/* Аккордеон Server questions */}
            <section className="flex flex-col items-center gap-6 pt-2 mode-fade" style={{ animationDelay: "380ms" }}>
              <h2 className="text-xl font-extrabold text-white tracking-tight text-center">
                {t("sipQuestions")}
              </h2>

              <div className={`${CARD} w-full max-w-[760px] rounded-2xl overflow-hidden divide-y divide-[#18202a]`}>
                {[1, 2, 3, 4, 5].map((n) => {
                  const open = openFaq === n
                  return (
                    <div
                      key={n}
                      className={`relative transition-colors duration-300 ${open ? "bg-gradient-to-r from-[#1c1a15] via-[#141922] to-[#121822]" : "hover:bg-white/[0.02]"}`}
                    >
                      <span className={`absolute left-0 top-0 bottom-0 w-[2px] bg-amber-400 origin-center transition-transform duration-300 ${open ? "scale-y-100" : "scale-y-0"}`} />
                      <button
                        onClick={() => setOpenFaq(open ? null : n)}
                        className="w-full flex items-center gap-4 px-6 py-5 text-left cursor-pointer"
                      >
                        <span className={`text-[11px] font-semibold w-5 transition-colors duration-300 ${open ? "text-amber-400" : "text-zinc-500"}`}>
                          {String(n).padStart(2, "0")}
                        </span>
                        <span className="flex-1 text-sm font-bold text-white">{t(`sipQ${n}`)}</span>
                        <span
                          className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors duration-300 ${
                            open ? "bg-amber-500/20 text-amber-400" : "bg-[#1a2230] text-zinc-400 hover:text-white"
                          }`}
                        >
                          <Plus className={`w-3.5 h-3.5 transition-transform duration-300 ${open ? "rotate-45" : ""}`} />
                        </span>
                      </button>
                      <div className={`grid transition-[grid-template-rows,opacity] duration-300 ease-out ${open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}>
                        <div className="overflow-hidden">
                          <div className="px-6 pb-6 pl-[60px] pr-12">
                            <p className="text-[13px] text-zinc-400 leading-relaxed">{t(`sipA${n}`).replace("{ip}", SERVER_IP)}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>

              <button
                onClick={() => goTo("rankings", "overall")}
                className="group mt-2 flex items-center gap-2 bg-[#f4f4f5] hover:bg-white text-black font-bold px-6 py-3.5 rounded-xl transition-all duration-200 text-xs cursor-pointer shadow-lg hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
              >
                <span>{t("sipExplore")}</span>
                <ArrowRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
              </button>
            </section>
          </div>
        )}

        {/* ===== EVENTS ===== */}
        {activeTab === "events" && (
          <div className="flex flex-col gap-6 pb-4">
            <PageHeading>{t("upcomingEvents")}</PageHeading>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {EVENTS.map((ev) => <EventCard key={ev.title} ev={ev} />)}
            </div>
          </div>
        )}


        {/* ===== PLAYER PROFILE ===== */}
        {activeTab === "profile" && profilePlayer && (() => {
          const pl = profilePlayer
          const points = calculatePlayerPoints(pl.tiers)
          const title = getTitleInfo(points)
          const rank = rankedPlayers.findIndex((p) => p.id === pl.id) + 1
          const total = rankedPlayers.length
          const regionName = REGION_FULL[pl.region] || pl.region
          const restricted = !!pl.restricted

          const rows = Object.entries(pl.tiers || {})
            .map(([mode, entry]) => ({ mode, ...normalizeTierEntry(entry) }))
            .filter((r) => r.tier && r.status !== "Untested")
            .map((r) => ({ ...r, pts: getTierPoints(restricted ? r.peak || r.tier : r.tier) }))
            .sort((a, b) => {
              const ar = !restricted && a.status === "Retired" ? 1 : 0
              const br = !restricted && b.status === "Retired" ? 1 : 0
              return ar !== br ? ar - br : b.pts - a.pts
            })

          const phrases = rows.map((r) =>
            restricted
              ? `peak ${(r.peak || r.tier).toUpperCase()} in ${MODE_FULL_NAMES[r.mode] || r.mode}`
              : `${r.status === "Retired" ? "retired " : ""}${r.tier.toUpperCase()} in ${MODE_FULL_NAMES[r.mode] || r.mode}`
          )
          const phraseText =
            phrases.length > 1 ? `${phrases.slice(0, -1).join(", ")} and ${phrases[phrases.length - 1]}` : phrases[0] || ""

          const mainRow = rows.find((r) => r.status !== "Retired") || rows[0]
          const sameTier = mainRow && !restricted
            ? INITIAL_PLAYERS.filter((p) => {
                if (p.id === pl.id || p.banned || p.restricted) return false
                const k = Object.keys(p.tiers || {}).find((m) => m.toLowerCase() === mainRow.mode.toLowerCase())
                if (!k) return false
                const d = normalizeTierEntry(p.tiers[k])
                return d.status !== "Retired" && d.status !== "Untested" && d.tier.toUpperCase() === mainRow.tier.toUpperCase()
              }).slice(0, 8)
            : []

          return (
            <div className="mode-fade mx-auto w-full max-w-[806px] flex flex-col gap-8 pb-4">
              <div className="flex flex-col gap-4">
                <button
                  onClick={() => goTo("rankings", "overall")}
                  className="group flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white transition cursor-pointer w-fit"
                >
                  <ArrowRight className="w-3.5 h-3.5 rotate-180 transition-transform group-hover:-translate-x-0.5" />
                  {t("rankings")}
                </button>

                <section className={`${CARD} rounded-2xl p-7 flex items-center gap-6`}>
                  <div className="w-[100px] h-[100px] shrink-0 rounded-xl bg-[#0b1018] border border-[#18202a] overflow-hidden flex items-end justify-center">
                    <img
                      src={`https://visage.surgeplay.com/bust/200/${pl.skinUsername || pl.username}`}
                      alt={pl.username}
                      className="h-full object-contain"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).src = "https://visage.surgeplay.com/bust/200/MHF_Steve"
                      }}
                    />
                  </div>
                  <div className="flex flex-col gap-2 min-w-0">
                    <div className="flex flex-wrap items-center gap-3">
                      <h1 className="text-[34px] leading-none font-extrabold text-white truncate">{pl.username}</h1>
                      {restricted ? (
                        <span className="px-2.5 py-1 rounded-md bg-[#4a1b27] text-[#fb7185] text-xs font-bold">Restricted</span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-md bg-[#3b3719] text-[#f7d54a] text-xs font-bold">{title.name}</span>
                      )}
                    </div>
                    <div className="text-[13px] text-zinc-400">
                      {restricted
                        ? `Restricted · unranked · ${regionName}`
                        : `#${rank} of ${total.toLocaleString()} overall · ${points} points · ${regionName}`}
                    </div>
                  </div>
                </section>
              </div>

              <p className="text-[14px] text-zinc-300 leading-relaxed">
                {restricted
                  ? `${pl.username} is a restricted ${regionName} Minecraft PvP player and is not ranked. Peak tiers${phraseText ? `: ${phraseText}.` : "."}`
                  : `${pl.username} is a ${regionName} Minecraft PvP player ranked #${rank} of ${total.toLocaleString()} overall with ${points} points (${title.name})${phraseText ? `: ${phraseText}.` : "."}`}
              </p>

              <section className={`${CARD} rounded-xl overflow-hidden`}>
                <div className="grid grid-cols-[1.3fr_1.3fr_1fr_1.2fr_0.6fr] px-4 py-3 text-xs text-zinc-400">
                  <span>Gamemode</span>
                  <span>Tier</span>
                  <span>Peak</span>
                  <span>Since</span>
                  <span className="text-right">Points</span>
                </div>
                <div className="divide-y divide-[#18202a] border-t border-[#18202a]">
                  {rows.map((r) => (
                    <div key={r.mode} className="grid grid-cols-[1.3fr_1.3fr_1fr_1.2fr_0.6fr] px-4 h-12 items-center text-sm hover:bg-white/[0.02] transition-colors">
                      <span className="flex items-center gap-2.5 font-medium text-white">
                        <img src={getModeIcon(r.mode) || modeById(r.mode)?.icon} alt="" className="w-4 h-4 object-contain" />
                        {r.mode}
                      </span>
                      <span className="flex items-center gap-2">
                        {restricted ? (
                          <span className="text-[10px] font-semibold tracking-wider uppercase text-rose-400">Restricted</span>
                        ) : (
                          <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${PROFILE_TIER_PILL(r.tier)}`}>{r.tier.toUpperCase()}</span>
                        )}
                        {!restricted && r.status === "Retired" && <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-400">Retired</span>}
                        {!restricted && r.status === "Inactive" && <span className="text-[10px] font-semibold tracking-wider uppercase text-orange-400">Inactive</span>}
                      </span>
                      <span>
                        {restricted && (r.peak || r.tier) ? (
                          <span className={`px-2.5 py-1 rounded-md text-xs font-bold ${PROFILE_TIER_PILL(r.peak || r.tier)}`}>{(r.peak || r.tier).toUpperCase()}</span>
                        ) : (
                          <span className="text-zinc-400">{r.peak || "—"}</span>
                        )}
                      </span>
                      <span className="text-zinc-400">{r.since || "—"}</span>
                      <span className="text-right font-bold text-white">{restricted ? "—" : r.pts}</span>
                    </div>
                  ))}
                </div>
              </section>

              {sameTier.length > 0 && mainRow && (
                <section className="flex flex-col gap-3">
                  <h2 className="text-lg font-bold text-white">Players in the same tier</h2>
                  <p className="text-[14px] text-zinc-300 leading-relaxed">
                    <b className="text-white">Also {mainRow.tier.toUpperCase()} in {mainRow.mode}: </b>
                    {sameTier.map((p, i) => (
                      <span key={p.id}>
                        {i > 0 && <span className="text-zinc-500"> · </span>}
                        <button onClick={() => openProfile(p)} className="underline underline-offset-2 text-zinc-300 hover:text-white cursor-pointer">
                          {p.username}
                        </button>
                      </span>
                    ))}
                  </p>
                </section>
              )}

              <section className="flex flex-col gap-3">
                <h2 className="text-lg font-bold text-white">Learn more</h2>
                <ul className="list-disc pl-5 marker:text-zinc-500 flex flex-col gap-2 text-[14px]">
                  <li>
                    <button onClick={() => scrollToSection("tier-test")} className="underline underline-offset-2 text-zinc-300 hover:text-white cursor-pointer text-left">
                      How to Get Tier Tested on IncTiers
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openInfoTab("points")} className="underline underline-offset-2 text-zinc-300 hover:text-white cursor-pointer text-left">
                      Minecraft PvP Tiers Explained: What HT1 to LT5 Mean
                    </button>
                  </li>
                  <li>
                    <button onClick={() => openInfoTab("titles")} className="underline underline-offset-2 text-zinc-300 hover:text-white cursor-pointer text-left">
                      IncTiers Points and Titles: How the Overall Ranking Works
                    </button>
                  </li>
                </ul>
              </section>
            </div>
          )
        })()}
      </div>

      {/* ===== FOOTER ===== */}
      <footer className="mt-20 w-full border-t border-[#141c28]">
        <div className="mx-auto w-full max-w-[1280px] px-[52px]">
          <div className="pt-[50px] pb-10 grid grid-cols-1 lg:grid-cols-[1fr_406px_220px] gap-10">
            <div className="flex flex-col items-start gap-4">
              <img src="/logo.png" alt="IncTiers Logo" className="h-9 w-auto object-contain" />
              <p className="text-[13px] text-zinc-300/80 leading-relaxed max-w-[340px]">{t("footerDesc")}</p>
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-3 bg-[#1b2536] rounded-lg pl-4 pr-2 py-2.5 w-fit">
                  <span className="text-[15px] font-bold tracking-wide text-white">{SERVER_IP}</span>
                  <button
                    onClick={copyServerIp}
                    className="w-6 h-6 rounded-md bg-[#141c2a] flex items-center justify-center text-zinc-300 hover:text-white cursor-pointer"
                    aria-label="Copy IP"
                  >
                    {copiedIp ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  </button>
                </div>
                <span className="text-[10px] text-zinc-400">{VERSIONS}</span>
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase mb-4">Rankings</div>
              <div className="grid grid-cols-2 gap-x-8">
                {[FOOTER_COL_1, FOOTER_COL_2].map((col, ci) => (
                  <div key={ci} className="flex flex-col gap-[18px]">
                    {col.map((id) => (
                      <button
                        key={id}
                        onClick={() => goTo("rankings", id)}
                        className="flex items-center gap-2 text-[13px] text-zinc-400 hover:text-white transition cursor-pointer w-fit"
                      >
                        {id === "overall" ? (
                          <Trophy className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                        ) : (
                          <img src={getModeIcon(id) || modeById(id)?.icon} alt="" className="w-3.5 h-3.5 object-contain" />
                        )}
                        <span>{id === "overall" ? "Overall" : modeById(id)?.label || id}</span>
                      </button>
                    ))}
                  </div>
                ))}
              </div>
            </div>

            <div>
              <div className="text-[10px] font-semibold tracking-wider text-zinc-400 uppercase mb-4">Explore</div>
              <div className="flex flex-col gap-[18px] text-[13px] text-zinc-400">
                <button onClick={() => goTo("server-ip")} className="text-left hover:text-white transition cursor-pointer w-fit">{t("serverIp")}</button>
                <button onClick={() => goTo("events")} className="text-left hover:text-white transition cursor-pointer w-fit">{t("events")}</button>
                <button onClick={() => scrollToSection("tier-test")} className="text-left hover:text-white transition cursor-pointer w-fit">{t("guides")}</button>
                <button onClick={() => scrollToSection("faq")} className="text-left hover:text-white transition cursor-pointer w-fit">FAQ</button>
              </div>
            </div>
          </div>

          <div className="border-t border-[#141c28] py-6 flex flex-col md:flex-row md:items-center justify-between gap-2 text-xs text-zinc-400">
            <span>© {new Date().getFullYear()} IncTiers. All rights reserved.</span>
            <span>Not an official Minecraft product. Not approved by or associated with Mojang or Microsoft.</span>
          </div>
        </div>
      </footer>

      {selectedPlayer && (
        <PlayerModal player={selectedPlayer} isOpen={!!selectedPlayer} onClose={() => setSelectedPlayer(null)} />
      )}
    </main>
  )
}
