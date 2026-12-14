/**
 * 생성 화면의 추천 프롬프트 예시. 누르면 입력란에 그대로 채워지는 프롬프트라
 * 화면 언어에 맞는 문장을 보여야 해서 메시지 파일이 아니라 언어별 짝으로 둔다.
 * 같은 항목의 ko·en은 같은 장면을 묘사한다.
 */
export const RECOMMEND_PROMPTS: readonly { ko: string; en: string }[] = [
  {
    ko: "네온 빛이 감도는 사이버펑크 여성",
    en: "Cyberpunk woman bathed in neon light",
  },
  {
    ko: "마법 숲속의 귀여운 털복숭이 몬스터 (픽사 스타일)",
    en: "Cute fluffy monster in a magical forest (Pixar style)",
  },
  {
    ko: "왕관을 쓴 위엄 있는 사자 유화",
    en: "Oil painting of a majestic lion wearing a crown",
  },
  {
    ko: "네온 조명이 켜진 아늑한 게이머의 방 (3D)",
    en: "Cozy gamer room lit with neon lights (3D)",
  },
  {
    ko: "구름 위에 떠 있는 환상적인 성",
    en: "Fantastical castle floating above the clouds",
  },
  {
    ko: "지혜가 담긴 노인의 흑백 인물 사진",
    en: "Black-and-white portrait of a wise old man",
  },
  {
    ko: "꽃과 물방울에 둘러싸인 향수병 광고 사진",
    en: "Perfume bottle ad shot surrounded by flowers and water droplets",
  },
  {
    ko: "기계 태엽과 고글을 착용한 스팀펑크 올빼미",
    en: "Steampunk owl wearing clockwork gears and goggles",
  },
  {
    ko: "자연에 뒤덮인 종말 이후의 도시 풍경",
    en: "Post-apocalyptic cityscape overgrown by nature",
  },
  {
    ko: "벚꽃이 흩날리는 우키요에 스타일의 게이샤",
    en: "Ukiyo-e style geisha among falling cherry blossoms",
  },
  {
    ko: "비 젖은 네온 고속도로를 달리는 미래형 스포츠카",
    en: "Futuristic sports car racing down a rain-soaked neon highway",
  },
  {
    ko: "숲 풍경과 여인의 옆모습이 겹친 이중 노출 예술",
    en: "Double exposure art of a woman's profile and a forest landscape",
  },
  {
    ko: "치즈가 흘러내리는 수제 버거 접사",
    en: "Close-up of a handmade burger with melting cheese",
  },
  {
    ko: "눈보라 속에 서 있는 바이킹 전사",
    en: "Viking warrior standing in a snowstorm",
  },
  {
    ko: "온실에서 화분에 물을 주는 귀여운 로봇",
    en: "Cute robot watering plants in a greenhouse",
  },
  {
    ko: "금색과 푸른색이 소용돌이치는 추상적인 플루이드 아트",
    en: "Abstract fluid art with swirling gold and blue",
  },
  {
    ko: "미니멀한 여우 모양 로고 디자인",
    en: "Minimal fox logo design",
  },
  {
    ko: "책이 날아다니는 신비로운 마법 도서관",
    en: "Mysterious magic library with flying books",
  },
  {
    ko: "평화롭고 정갈한 일본식 젠 가든",
    en: "Peaceful, tidy Japanese zen garden",
  },
  {
    ko: "비 오는 도쿄의 사이버펑크 길거리 음식 노점",
    en: "Cyberpunk street food stall in rainy Tokyo",
  },
  {
    ko: "눈동자 속에 우주가 비치는 초현실적 눈 접사",
    en: "Surreal eye close-up with the universe reflected in the iris",
  },
  {
    ko: "드래곤과 싸우는 중세 기사의 서사적 전투",
    en: "Epic battle of a medieval knight fighting a dragon",
  },
  {
    ko: "수정 알에서 깨어나는 귀여운 아기 드래곤",
    en: "Cute baby dragon hatching from a crystal egg",
  },
  {
    ko: "80년대 레트로 신스웨이브 풍경",
    en: "80s retro synthwave landscape",
  },
  {
    ko: "사무실 배경의 전문적인 여성 프로필 사진",
    en: "Professional headshot of a woman in an office setting",
  },
  {
    ko: "지구 배경의 심우주를 유영하는 우주비행사",
    en: "Astronaut floating in deep space with Earth behind",
  },
  {
    ko: "불사조가 그려진 화려한 스테인드글라스",
    en: "Ornate stained glass featuring a phoenix",
  },
  {
    ko: "유럽 노천카페의 정밀한 연필 스케치",
    en: "Detailed pencil sketch of a European sidewalk café",
  },
  {
    ko: "언덕 위의 으스스한 유령 저택",
    en: "Spooky haunted mansion on a hill",
  },
  {
    ko: "깔끔한 화이트 톤의 미래 우주 정거장 내부",
    en: "Clean, all-white interior of a futuristic space station",
  },
  {
    ko: "손뜨개 질감이 생생한 귀여운 고양이 인형",
    en: "Cute cat plush with vivid hand-knit texture",
  },
  {
    ko: "빛을 내는 해양 생물들이 사는 수중 도시",
    en: "Underwater city home to glowing sea creatures",
  },
  {
    ko: "풍선껌을 불고 있는 팝아트 스타일 여인",
    en: "Pop art woman blowing a bubblegum bubble",
  },
  {
    ko: "파리 에펠탑이 그려진 빈티지 여행 포스터",
    en: "Vintage travel poster of the Eiffel Tower in Paris",
  },
  {
    ko: "보름달 아래서 울부짖는 늑대",
    en: "Wolf howling under the full moon",
  },
  {
    ko: "내부 부품이 보이는 투명한 피부의 사이보그",
    en: "Cyborg with translucent skin revealing internal parts",
  },
  {
    ko: "김이 모락모락 나는 지브리 스타일의 라멘",
    en: "Steaming bowl of ramen in Ghibli style",
  },
  {
    ko: "로우 폴리(Low Poly) 스타일의 밤 캠핑장",
    en: "Low-poly night campsite",
  },
  {
    ko: "아방가르드 패션을 입은 모델의 화보 촬영",
    en: "Fashion editorial of a model in avant-garde clothing",
  },
  {
    ko: "비 오는 런던 거리를 그린 수채화",
    en: "Watercolor of a rainy London street",
  },
  {
    ko: "현대적인 사무실에서 협업하는 다양한 사람들",
    en: "Diverse team collaborating in a modern office",
  },
  {
    ko: "시계 부품으로 만들어진 정교한 기계 심장",
    en: "Intricate mechanical heart made of clock parts",
  },
  {
    ko: "떠다니는 섬과 폭포가 있는 초현실적 풍경 (달리 스타일)",
    en: "Surreal landscape with floating islands and waterfalls (Dalí style)",
  },
  {
    ko: "3D 아이콘 스타일의 귀여운 우주선",
    en: "Cute spaceship in 3D icon style",
  },
  {
    ko: "판타지 세계의 낡은 종이 지도",
    en: "Worn paper map of a fantasy world",
  },
  {
    ko: "전투 흔적이 남은 파워 아머를 입은 미래 군인",
    en: "Future soldier in battle-scarred power armor",
  },
  {
    ko: "나무 탁자 위 신선한 과일 바구니 정물화",
    en: "Still life of a fresh fruit basket on a wooden table",
  },
  {
    ko: "종이를 겹겹이 오려 만든 숲 속 풍경 (페이퍼 아트)",
    en: "Layered paper-cut forest scene (paper art)",
  },
  {
    ko: "트랙 위를 드리프트 하는 붉은 스포츠카",
    en: "Red sports car drifting on a race track",
  },
  {
    ko: "아침 햇살이 비치는 보헤미안 스타일 침실",
    en: "Bohemian bedroom in the morning sunlight",
  },
  {
    ko: "선글라스를 끼고 스케이트보드를 타는 힙합 스타일 고양이",
    en: "Hip-hop cat in sunglasses riding a skateboard",
  },
  {
    ko: "크리스털로 이루어진 신비로운 동굴 내부",
    en: "Inside a mysterious crystal cave",
  },
  {
    ko: "화려한 네온 사인이 반사되는 비 오는 밤의 홍콩 거리",
    en: "Rainy Hong Kong street at night reflecting vivid neon signs",
  },
  {
    ko: "빈티지 필름 카메라 느낌의 70년대 미국 로드트립 풍경",
    en: "70s American road trip scene with a vintage film camera look",
  },
  {
    ko: "물속에서 잉크가 번지는 듯한 추상적인 연기 예술",
    en: "Abstract smoke art like ink spreading in water",
  },
  {
    ko: "거대한 버섯들이 자라난 환상의 숲",
    en: "Fantasy forest of giant mushrooms",
  },
  {
    ko: "폭신폭신한 질감의 3D 클레이 애니메이션 스타일 토끼",
    en: "Fluffy 3D claymation-style bunny",
  },
  {
    ko: "황금빛 밀밭 위로 떨어지는 거대한 우주선",
    en: "Giant spaceship descending over a golden wheat field",
  },
  {
    ko: "얼음과 불이 공존하는 마법 검의 클로즈업",
    en: "Close-up of a magic sword wreathed in ice and fire",
  },
  {
    ko: "복고풍 픽셀 아트 스타일의 8비트 게임 도시",
    en: "Retro 8-bit pixel art game city",
  },
  {
    ko: "유리병 안에 담긴 작고 정교한 요정의 집",
    en: "Tiny, intricate fairy house inside a glass jar",
  },
  {
    ko: "미래 도시의 하늘을 나는 자동차 교통 체증",
    en: "Flying car traffic jam in a futuristic city sky",
  },
  {
    ko: "다채로운 산호초 위를 헤엄치는 바다거북",
    en: "Sea turtle swimming over a colorful coral reef",
  },
  {
    ko: "눈 덮인 산장과 따뜻한 벽난로가 있는 아늑한 거실",
    en: "Cozy living room with a warm fireplace in a snowy cabin",
  },
  {
    ko: "사막 한가운데 있는 오아시스와 고대 유적",
    en: "Desert oasis with ancient ruins",
  },
  {
    ko: "사이버펑크 스타일의 사무라이 전사",
    en: "Cyberpunk samurai warrior",
  },
  {
    ko: "물방울이 맺힌 신선한 딸기 타르트 음식 사진",
    en: "Food photo of a fresh strawberry tart with water droplets",
  },
  {
    ko: "구름을 뚫고 올라온 마천루 꼭대기 뷰",
    en: "View from the top of a skyscraper piercing the clouds",
  },
  {
    ko: "화려한 기모노를 입은 여우 가면 소녀 일러스트",
    en: "Illustration of a girl in a fox mask and an ornate kimono",
  },
  {
    ko: "오로라가 펼쳐진 밤하늘 아래의 이글루",
    en: "Igloo under an aurora-lit night sky",
  },
  {
    ko: "기하학적 패턴으로 이루어진 미니멀리즘 건축물",
    en: "Minimalist architecture built from geometric patterns",
  },
  {
    ko: "영화 '매트릭스' 느낌의 초록색 디지털 코드 비",
    en: "Green digital code rain inspired by The Matrix",
  },
  {
    ko: "스팀펑크 스타일의 거대한 비행선",
    en: "Giant steampunk airship",
  },
  {
    ko: "반짝이는 보석으로 장식된 왕관",
    en: "Crown adorned with sparkling jewels",
  },
  {
    ko: "해질녘 해변가에서 피아노를 치는 실루엣",
    en: "Silhouette playing piano on the beach at sunset",
  },
  {
    ko: "고흐의 '별이 빛나는 밤' 스타일로 그린 현대 도시",
    en: "Modern city painted in the style of Van Gogh's The Starry Night",
  },
  {
    ko: "용암이 흐르는 화산 지대와 번개",
    en: "Volcanic landscape with flowing lava and lightning",
  },
  {
    ko: "투명한 유리로 만들어진 미래형 스마트폰 콘셉트 디자인",
    en: "Concept design of a futuristic transparent glass smartphone",
  },
  {
    ko: "알록달록한 앵무새들이 가득한 열대 우림",
    en: "Tropical rainforest full of colorful parrots",
  },
  {
    ko: "레고 블록으로 만들어진 세계 유명 랜드마크",
    en: "World-famous landmarks built from LEGO bricks",
  },
  {
    ko: "안개 낀 런던 거리를 걷는 탐정",
    en: "Detective walking down a foggy London street",
  },
  {
    ko: "우주 공간에 떠 있는 거대한 도넛",
    en: "Giant donut floating in outer space",
  },
  {
    ko: "빛나는 마법진을 그리고 있는 마법사",
    en: "Wizard drawing a glowing magic circle",
  },
  {
    ko: "종이접기(오리가미) 스타일로 표현된 동물원",
    en: "Zoo depicted in origami style",
  },
  {
    ko: "수채화 물감이 번진 듯한 몽환적인 꽃밭",
    en: "Dreamy flower field like bleeding watercolor paint",
  },
  {
    ko: "드론으로 촬영한 가을 단풍 숲의 항공 뷰",
    en: "Drone aerial view of an autumn forest",
  },
  {
    ko: "사탕과 젤리로 만들어진 달콤한 캔디 랜드",
    en: "Sweet candy land made of candy and jelly",
  },
  {
    ko: "강력한 에너지를 내뿜는 슈퍼히어로의 착지 포즈",
    en: "Superhero landing pose radiating powerful energy",
  },
  {
    ko: "고대 이집트 신전의 내부와 벽화",
    en: "Interior and murals of an ancient Egyptian temple",
  },
  {
    ko: "매크로 렌즈로 촬영한 곤충의 정밀한 눈",
    en: "Macro shot of an insect's detailed compound eye",
  },
  {
    ko: "카툰 렌더링 스타일의 레이싱 자동차 경주",
    en: "Cartoon-rendered race car competition",
  },
  {
    ko: "유령들이 파티를 즐기는 할로윈 호박 밭",
    en: "Halloween pumpkin patch where ghosts throw a party",
  },
  {
    ko: "석양을 등지고 달리는 야생 말 무리",
    en: "Herd of wild horses galloping against the sunset",
  },
  {
    ko: "미래지향적인 디자인의 화이트 스니커즈 제품 사진",
    en: "Product photo of futuristic white sneakers",
  },
  {
    ko: "깊은 바닷속에 가라앉은 해적선과 보물 상자",
    en: "Sunken pirate ship and treasure chest deep under the sea",
  },
  {
    ko: "화려한 색감의 그래피티로 뒤덮인 벽",
    en: "Wall covered in vibrant graffiti",
  },
  {
    ko: "로코코 양식의 화려한 드레스를 입은 귀족",
    en: "Aristocrat in an ornate Rococo gown",
  },
  {
    ko: "비눗방울 속에 갇힌 작은 세상",
    en: "Tiny world trapped inside a soap bubble",
  },
  {
    ko: "거대한 로봇과 교감하는 작은 소녀",
    en: "Little girl bonding with a giant robot",
  },
  {
    ko: "대리석 조각상 느낌의 그리스 신화 포세이돈",
    en: "Poseidon from Greek mythology as a marble statue",
  },
  {
    ko: "친구들과 함께 찍은 빈티지 폴라로이드 감성 사진",
    en: "Vintage Polaroid-style photo with friends",
  },
  {
    ko: "하트 모양 라떼 아트가 그려진 따뜻한 커피 한 잔",
    en: "Warm cup of coffee with heart latte art",
  },
  {
    ko: "공원을 신나게 뛰어다니는 웰시코기 강아지",
    en: "Welsh corgi puppy running happily through a park",
  },
  {
    ko: "무대 조명을 받고 있는 우아한 발레리나",
    en: "Graceful ballerina under stage lights",
  },
  {
    ko: "여행 소지품들이 가지런히 정리된 널링(Knolling) 항공샷",
    en: "Knolling flat lay of neatly arranged travel essentials",
  },
  {
    ko: "심해 속에서 빛을 내는 신비로운 해파리 떼",
    en: "Swarm of mysterious glowing jellyfish in the deep sea",
  },
  {
    ko: "동양적인 여백의 미가 느껴지는 수묵화 풍경",
    en: "Ink wash landscape with the beauty of empty space",
  },
  {
    ko: "어둠 속에서 형광색으로 빛나는 호랑이 얼굴",
    en: "Tiger face glowing fluorescent in the dark",
  },
  {
    ko: "전구 안에 들어 있는 미니어처 세상",
    en: "Miniature world inside a light bulb",
  },
  {
    ko: "타일 조각으로 이루어진 모자이크 초상화",
    en: "Mosaic portrait made of tile pieces",
  },
  {
    ko: "신비로운 문양이 그려진 타로 카드 디자인",
    en: "Tarot card design with mystical symbols",
  },
  {
    ko: "숲속 깊은 곳에 있는 럭셔리한 트리하우스 호텔",
    en: "Luxury treehouse hotel deep in the forest",
  },
  {
    ko: "디지털 오류가 난 듯한 글리치(Glitch) 아트 스타일 인물",
    en: "Portrait in glitch art style, like a digital error",
  },
  {
    ko: "빛을 받아 영롱하게 반짝이는 다이아몬드 접사",
    en: "Close-up of a diamond sparkling in the light",
  },
  {
    ko: "현대적인 스트릿 패션을 입은 조선시대 선비",
    en: "Joseon-era scholar wearing modern streetwear",
  },
  {
    ko: "치즈가 길게 늘어나는 페퍼로니 피자 광고 사진",
    en: "Pepperoni pizza ad photo with long cheese pulls",
  },
  {
    ko: "비 내리는 밤, 가로등 아래 서 있는 누아르 영화 탐정",
    en: "Noir film detective under a streetlight on a rainy night",
  },
  {
    ko: "투명하고 정교하게 조각된 백조 얼음 조각상",
    en: "Clear, intricately carved swan ice sculpture",
  },
  {
    ko: "장노출로 촬영한 파이어 댄서의 불꽃 궤적",
    en: "Long-exposure shot of a fire dancer's flame trails",
  },
  {
    ko: "물고기들과 함께하는 앨리스 스타일의 수중 티타임",
    en: "Alice-style underwater tea party with fish",
  },
  {
    ko: "진짜 강아지를 산책시키는 로봇 강아지",
    en: "Robot dog walking a real dog",
  },
  {
    ko: "피라미드 위로 거대한 UFO가 떠 있는 풍경",
    en: "Giant UFO hovering above the pyramids",
  },
  {
    ko: "일본 골목길의 감성적인 자판기 야경",
    en: "Moody night shot of vending machines in a Japanese alley",
  },
  {
    ko: "브라운관 TV들이 쌓여 있는 레트로 설치 미술",
    en: "Retro installation art of stacked CRT TVs",
  },
  {
    ko: "웅장한 스테인드글라스가 있는 고딕 양식 성당 내부",
    en: "Interior of a Gothic cathedral with grand stained glass",
  },
  {
    ko: "이슬 맺힌 버섯 위에 앉아 있는 작은 요정",
    en: "Tiny fairy sitting on a dewy mushroom",
  },
  {
    ko: "관중들로 가득 찬 열광적인 축구 경기장 스타디움",
    en: "Packed soccer stadium full of roaring fans",
  },
  {
    ko: "미스터리한 문양이 그려진 밀밭 서클(크롭 서클) 드론 샷",
    en: "Drone shot of mysterious crop circles in a wheat field",
  },
  {
    ko: "쿠바 하바나 거리의 올드카와 파스텔톤 건물들",
    en: "Classic cars and pastel buildings on a street in Havana, Cuba",
  },
  {
    ko: "고급스러운 접시에 담긴 형형색색의 초밥 세트",
    en: "Colorful sushi set on an elegant plate",
  },
  {
    ko: "눈 오는 창가에 놓인 마시멜로 핫초코",
    en: "Hot chocolate with marshmallows by a snowy window",
  },
  {
    ko: "선글라스를 끼고 껌을 씹는 그리스 조각상 (베이퍼웨이브)",
    en: "Greek statue in sunglasses chewing gum (vaporwave)",
  },
  {
    ko: "액체 금속으로 이루어진 듯한 흐르는 형태의 조형물",
    en: "Flowing sculpture that looks like liquid metal",
  },
  {
    ko: "말끔한 정장을 차려입은 똑똑해 보이는 여우",
    en: "Clever-looking fox in a sharp suit",
  },
  {
    ko: "공중 부양하며 명상하는 수도승",
    en: "Monk meditating while levitating",
  },
  {
    ko: "할로윈 호박을 들고 있는 귀여운 꼬마 유령 일러스트",
    en: "Cute illustration of a little ghost holding a Halloween pumpkin",
  },
  {
    ko: "투명한 크리스털로 만들어진 체스 말과 체스판",
    en: "Chess pieces and board made of clear crystal",
  },
  {
    ko: "복잡한 전선이 연결된 사이버펑크 오토바이 헬멧",
    en: "Cyberpunk motorcycle helmet with tangled wires",
  },
  {
    ko: "파스텔 고스(Pastel Goth) 스타일의 소녀 캐릭터",
    en: "Pastel goth girl character",
  },
  {
    ko: "흰 연기를 내뿜으며 달리는 스팀펑크 증기 기관차",
    en: "Steampunk steam locomotive puffing white smoke",
  },
  {
    ko: "밤바다 파도에 푸르게 빛나는 야광 플랑크톤",
    en: "Bioluminescent plankton glowing blue in night waves",
  },
  {
    ko: "황야에서 결투를 준비하는 서부 카우보이",
    en: "Western cowboy preparing for a duel in the wilderness",
  },
  {
    ko: "지구와 우주를 연결하는 궤도 엘리베이터 콘셉트 아트",
    en: "Concept art of a space elevator linking Earth and space",
  },
  {
    ko: "도자기 물레 위에서 빚어지고 있는 점토 항아리",
    en: "Clay pot being shaped on a pottery wheel",
  },
  {
    ko: "화려한 그래피티로 뒤덮인 지하철 전동차",
    en: "Subway train covered in vivid graffiti",
  },
  {
    ko: "금박 장식이 올라간 화려한 로코코 스타일 케이크",
    en: "Ornate Rococo-style cake with gold leaf",
  },
  {
    ko: "타피오카 펄이 가득한 버블티 귀여운 일러스트",
    en: "Cute illustration of bubble tea full of tapioca pearls",
  },
  {
    ko: "금속 부품으로 조립된 정교한 기계 나비",
    en: "Intricate mechanical butterfly assembled from metal parts",
  },
  {
    ko: "정글 유적지에서 발견된 빛나는 수정 해골",
    en: "Glowing crystal skull discovered in jungle ruins",
  },
  {
    ko: "해변가에 지어진 아주 정교하고 거대한 모래성",
    en: "Enormous, intricately detailed sandcastle on the beach",
  },
  {
    ko: "대나무 숲에서 낮잠을 자고 있는 귀여운 레서판다",
    en: "Cute red panda napping in a bamboo forest",
  },
  {
    ko: "다채로운 산호초 사이를 헤엄치는 열대어 떼",
    en: "School of tropical fish swimming through a colorful coral reef",
  },
  {
    ko: "눈 덮인 산봉우리 위로 펼쳐진 환상적인 오로라",
    en: "Spectacular aurora over snowy mountain peaks",
  },
  {
    ko: "아침 이슬이 맺힌 거미줄의 초근접 매크로 사진",
    en: "Extreme macro shot of a spider web covered in morning dew",
  },
  {
    ko: "노을 지는 해변가 야자수 아래의 해먹",
    en: "Hammock under palm trees on a beach at sunset",
  },
  {
    ko: "화려한 깃털을 뽐내는 공작새의 정면 샷",
    en: "Front view of a peacock showing off its vibrant feathers",
  },
  {
    ko: "비 오는 날 연잎 우산을 쓰고 있는 개구리 일러스트",
    en: "Illustration of a frog using a lotus leaf as an umbrella on a rainy day",
  },
  {
    ko: "광활한 초원을 달리는 야생마들의 역동적인 모습",
    en: "Wild horses galloping across a vast grassland",
  },
  {
    ko: "깊은 밤 보름달 앞을 날아가는 올빼미 실루엣",
    en: "Owl silhouette flying past the full moon late at night",
  },
  {
    ko: "따뜻한 온천을 즐기고 있는 카피바라 가족",
    en: "Capybara family relaxing in a warm hot spring",
  },
  {
    ko: "딸기와 생크림이 듬뿍 올라가 있는 팬케이크",
    en: "Pancakes piled high with strawberries and whipped cream",
  },
  {
    ko: "갓 구워낸 바게트와 크루아상이 진열된 빵집",
    en: "Bakery displaying freshly baked baguettes and croissants",
  },
  {
    ko: "얼음이 가득 담긴 시원한 모히또 칵테일 한 잔",
    en: "Refreshing mojito cocktail packed with ice",
  },
  {
    ko: "치즈가 쭉 늘어나는 페퍼로니 피자 광고 컷",
    en: "Pepperoni pizza ad shot with a long cheese pull",
  },
  {
    ko: "김이 모락모락 나는 따뜻한 어묵 탕",
    en: "Steaming bowl of warm fish cake soup",
  },
  {
    ko: "알록달록한 마카롱이 쌓여 있는 디저트 타워",
    en: "Dessert tower of colorful macarons",
  },
  {
    ko: "숯불 위에서 맛있게 익어가는 스테이크",
    en: "Steak grilling over charcoal",
  },
  {
    ko: "신선한 회가 예쁘게 플레이팅 된 고급 일식",
    en: "Upscale Japanese meal with beautifully plated fresh sashimi",
  },
  {
    ko: "초콜릿 시럽이 흐르는 바닐라 아이스크림",
    en: "Vanilla ice cream dripping with chocolate syrup",
  },
  {
    ko: "캠핑장에서 구워 먹는 마시멜로 꼬치",
    en: "Toasting marshmallow skewers at a campsite",
  },
  {
    ko: "마법의 지팡이를 들고 주문을 외우는 해리포터 스타일 소년",
    en: "Harry Potter-style boy casting a spell with a magic wand",
  },
  {
    ko: "구름 위에 떠 있는 신비로운 천공의 성 라퓨타",
    en: "Mysterious Castle in the Sky, Laputa, floating above the clouds",
  },
  {
    ko: "유니콘과 함께 숲속을 거니는 요정",
    en: "Fairy strolling through the forest with a unicorn",
  },
  {
    ko: "보라색 마법 약이 끓고 있는 마녀의 가마솥",
    en: "Witch's cauldron bubbling with a purple potion",
  },
  {
    ko: "거대한 도끼를 든 드워프 대장장이",
    en: "Dwarf blacksmith wielding a giant axe",
  },
  {
    ko: "달빛 아래서 변신 중인 늑대인간",
    en: "Werewolf transforming under the moonlight",
  },
  {
    ko: "심해의 보물을 지키고 있는 거대한 문어 괴물",
    en: "Giant octopus monster guarding deep-sea treasure",
  },
  {
    ko: "반짝이는 가루를 뿌리며 날아다니는 팅커벨",
    en: "Tinker Bell flying and sprinkling sparkling dust",
  },
  {
    ko: "고대 신전에 잠들어 있는 석상 골렘",
    en: "Stone golem sleeping in an ancient temple",
  },
  {
    ko: "불을 뿜으며 하늘을 나는 붉은 용",
    en: "Red dragon breathing fire as it flies through the sky",
  },
  {
    ko: "화성 식민지의 돔 형태 거주지와 로버",
    en: "Domed habitats and a rover on a Mars colony",
  },
  {
    ko: "인간과 똑같이 생긴 안드로이드 로봇의 얼굴",
    en: "Face of an android robot that looks exactly human",
  },
  {
    ko: "홀로그램 인터페이스를 조작하는 해커",
    en: "Hacker operating a holographic interface",
  },
  {
    ko: "레이저 총격전이 벌어지는 우주 정거장 복도",
    en: "Space station corridor during a laser shootout",
  },
  {
    ko: "날아다니는 택시들이 가득한 2077년의 미래 도시",
    en: "Futuristic city in 2077 full of flying taxis",
  },
  {
    ko: "사이버네틱 의수를 착용한 미래 군인",
    en: "Future soldier with a cybernetic prosthetic arm",
  },
  {
    ko: "거대한 우주선이 지구 궤도에 정박해 있는 모습",
    en: "Giant spaceship docked in Earth's orbit",
  },
  {
    ko: "형광색 네온으로 빛나는 사이버펑크 오토바이",
    en: "Cyberpunk motorcycle glowing with fluorescent neon",
  },
  {
    ko: "인공지능 로봇이 서빙하는 미래의 카페",
    en: "Futuristic café where AI robots serve customers",
  },
  {
    ko: "시공간을 넘어 이동하는 타임머신",
    en: "Time machine traveling through space and time",
  },
  {
    ko: "고운 한복을 입고 경복궁을 거니는 소녀",
    en: "Girl in a graceful hanbok strolling through Gyeongbokgung Palace",
  },
  {
    ko: "중세 시대 갑옷을 입은 여왕의 초상화",
    en: "Portrait of a queen in medieval armor",
  },
  {
    ko: "화려한 무대 의상을 입은 K-pop 아이돌",
    en: "K-pop idol in a dazzling stage outfit",
  },
  {
    ko: "우주복 헬멧을 벗고 웃고 있는 우주비행사",
    en: "Smiling astronaut with the space helmet off",
  },
  {
    ko: "탐험가 모자를 쓰고 정글을 헤치고 나가는 남성",
    en: "Man in an explorer's hat pushing through the jungle",
  },
  {
    ko: "우아하게 점프하는 발레리나의 실루엣",
    en: "Silhouette of a ballerina leaping gracefully",
  },
  {
    ko: "가죽 재킷을 입은 펑크 록 밴드 보컬",
    en: "Punk rock band vocalist in a leather jacket",
  },
  {
    ko: "요가 동작을 취하고 있는 평화로운 모습",
    en: "Peaceful scene of someone holding a yoga pose",
  },
  {
    ko: "패션 위크 런웨이를 걷는 모델",
    en: "Model walking the runway at fashion week",
  },
  {
    ko: "도서관 사다리에 앉아 책을 읽는 학생",
    en: "Student reading a book while sitting on a library ladder",
  },
  {
    ko: "고흐의 '별이 빛나는 밤' 스타일로 그린 서울 야경",
    en: "Seoul at night painted in the style of Van Gogh's The Starry Night",
  },
  {
    ko: "피카소의 큐비즘 스타일로 표현한 기타 연주자",
    en: "Guitarist depicted in Picasso's cubist style",
  },
  {
    ko: "여백의 미가 느껴지는 동양화 스타일의 매화",
    en: "Plum blossoms in East Asian painting style with graceful empty space",
  },
  {
    ko: "앤디 워홀 스타일의 팝아트 캔 통조림",
    en: "Andy Warhol-style pop art cans",
  },
  {
    ko: "아이의 동심으로 그린 듯한 크레파스 낙서 스타일",
    en: "Crayon doodle style, as if drawn by a child",
  },
  {
    ko: "네온 사인 튜브로 만들어진 타이포그래피 아트",
    en: "Typography art made of neon sign tubes",
  },
  {
    ko: "대리석으로 조각된 듯한 정교한 천사상",
    en: "Intricate angel statue that looks carved from marble",
  },
  {
    ko: "성당의 화려한 스테인드글라스 빛 그림자",
    en: "Colorful light and shadow from cathedral stained glass",
  },
  {
    ko: "힙합 스타일의 거리 그래피티 아트",
    en: "Hip-hop street graffiti art",
  },
  {
    ko: "8비트 도트 감성의 레트로 게임 캐릭터",
    en: "Retro game character with 8-bit pixel charm",
  },
  {
    ko: "전통과 현대가 조화된 모던 한옥 인테리어",
    en: "Modern hanok interior blending tradition and modernity",
  },
  {
    ko: "식물로 가득 찬 유리 온실 카페",
    en: "Glass greenhouse café full of plants",
  },
  {
    ko: "책이 천장까지 쌓여 있는 웅장한 도서관",
    en: "Grand library with books stacked to the ceiling",
  },
  {
    ko: "인피니티 풀에서 바라본 바다의 수평선",
    en: "Ocean horizon seen from an infinity pool",
  },
  {
    ko: "빈티지 감성의 에어스트림 캠핑카 내부",
    en: "Vintage Airstream camper interior",
  },
  {
    ko: "거대한 나무 위에 지어진 동화 속 트리하우스",
    en: "Fairy-tale treehouse built on a giant tree",
  },
  {
    ko: "파도가 부서지는 절벽 위의 하얀 등대",
    en: "White lighthouse on a cliff with crashing waves",
  },
  {
    ko: "회전목마가 돌아가는 밤의 놀이공원",
    en: "Amusement park at night with a spinning carousel",
  },
  {
    ko: "폐허가 된 공장에 빛이 들어오는 모습",
    en: "Light streaming into an abandoned factory",
  },
  {
    ko: "화이트 호리존 스튜디오의 조명 장비",
    en: "Lighting gear in a white cyclorama studio",
  },
  {
    ko: "털이 보송보송한 빈티지 테디베어 인형",
    en: "Fuzzy vintage teddy bear",
  },
  {
    ko: "철길 위를 달리는 장난감 기차 세트",
    en: "Toy train set running on its tracks",
  },
  {
    ko: "태엽을 감으면 돌아가는 고전적인 오르골",
    en: "Classic wind-up music box",
  },
  {
    ko: "장식볼이 가득 달린 화려한 크리스마스 트리",
    en: "Lavish Christmas tree covered in ornaments",
  },
  {
    ko: "빨간 리본이 묶인 선물 상자 꾸러미",
    en: "Gift boxes tied with red ribbons",
  },
  {
    ko: "목욕물 위에 둥둥 떠 있는 노란 고무 오리",
    en: "Yellow rubber duck floating in a bath",
  },
  {
    ko: "하늘로 날아가는 알록달록한 풍선 다발",
    en: "Bunch of colorful balloons floating into the sky",
  },
  {
    ko: "레고 블록으로 쌓아 올린 거대한 성",
    en: "Giant castle built from LEGO bricks",
  },
  {
    ko: "책상 위에 놓인 종이학 한 마리",
    en: "Single paper crane on a desk",
  },
  {
    ko: "손가락 사이로 흘러내리는 투명한 슬라임",
    en: "Clear slime oozing through fingers",
  },
  {
    ko: "비 오는 날 창문에 맺힌 빗방울과 도시 불빛",
    en: "Raindrops on a window with city lights on a rainy day",
  },
  {
    ko: "산 정상에서 바라본 장엄한 일출",
    en: "Majestic sunrise seen from a mountain summit",
  },
  {
    ko: "안개 낀 자작나무 숲의 신비로운 분위기",
    en: "Mysterious atmosphere of a misty birch forest",
  },
  {
    ko: "밤하늘을 수놓은 화려한 불꽃놀이 축제",
    en: "Spectacular fireworks festival lighting up the night sky",
  },
  {
    ko: "가을 낙엽이 떨어진 공원의 쓸쓸한 벤치",
    en: "Lonely park bench covered in fallen autumn leaves",
  },
  {
    ko: "벽난로 불꽃을 바라보며 마시는 핫초코의 감성",
    en: "The cozy feeling of sipping hot chocolate by the fireplace",
  },
  {
    ko: "시원하게 쏟아지는 폭포수와 무지개",
    en: "Rushing waterfall with a rainbow",
  },
  {
    ko: "구름 위를 걷는 듯한 몽환적인 꿈속 장면",
    en: "Dreamy scene like walking on clouds",
  },
  {
    ko: "으스스한 안개가 깔린 묘지의 공포 분위기",
    en: "Eerie graveyard shrouded in fog",
  },
  {
    ko: "촛불이 켜진 로맨틱한 저녁 식사 테이블",
    en: "Romantic candlelit dinner table",
  },
  {
    ko: "펼쳐진 책 속에서 튀어나오는 입체적인 이야기 세상",
    en: "Pop-up story world leaping out of an open book",
  },
  {
    ko: "전구 유리 안에 우주가 들어 있는 초현실적 이미지",
    en: "Surreal image of a universe inside a glass light bulb",
  },
  {
    ko: "하늘까지 이어진 끝없는 구름 사다리",
    en: "Endless ladder of clouds reaching the sky",
  },
  {
    ko: "물방울로 만들어진 드레스를 입은 여인",
    en: "Woman wearing a dress made of water droplets",
  },
  {
    ko: "이글거리는 불꽃으로 이루어진 호랑이 형상",
    en: "Tiger formed from blazing flames",
  },
  {
    ko: "투명하고 섬세한 유리 공예로 만든 꽃",
    en: "Flower made of delicate, translucent glasswork",
  },
  {
    ko: "정교한 금속 부품으로 조립된 기계 곤충",
    en: "Mechanical insect assembled from intricate metal parts",
  },
  {
    ko: "세상의 모든 것이 털실로 짜여 있는 니트 세상",
    en: "Knitted world where everything is made of yarn",
  },
  {
    ko: "종이 상자를 오려 만든 미니어처 도시",
    en: "Miniature city cut out of cardboard boxes",
  },
  {
    ko: "거울 미로 속에 갇힌 듯한 무한 반사 이미지",
    en: "Infinite reflections, as if trapped in a mirror maze",
  },
  {
    ko: "새벽 안개 속 유리 온실에서 피어난 거대한 달꽃, 몽환적인 판타지 일러스트",
    en: "Giant moonflower blooming in a glass greenhouse in the dawn mist, dreamy fantasy illustration",
  },
  {
    ko: "미래형 도서관 안을 떠다니는 홀로그램 책과 푸른 조명, 시네마틱 콘셉트 아트",
    en: "Holographic books floating in a futuristic library with blue light, cinematic concept art",
  },
  {
    ko: "노을빛 사막 위를 걷는 기계 코끼리 행렬, 초현실적인 와이드샷",
    en: "Procession of mechanical elephants crossing a sunset desert, surreal wide shot",
  },
  {
    ko: "비 오는 골목의 라멘 가게 앞에서 우산을 든 고양이, 따뜻한 일본 감성",
    en: "Cat holding an umbrella outside a ramen shop in a rainy alley, warm Japanese mood",
  },
  {
    ko: "붉은 협곡 사이를 질주하는 호버 바이크, 역동적인 SF 포스터",
    en: "Hover bike racing through a red canyon, dynamic sci-fi poster",
  },
  {
    ko: "구름 위에 세워진 하얀 대리석 도시, 웅장한 판타지 배경",
    en: "White marble city built on the clouds, epic fantasy backdrop",
  },
  {
    ko: "오로라가 흐르는 밤하늘 아래 얼음 성, 동화풍 디지털 페인팅",
    en: "Ice castle under an aurora-filled night sky, fairy-tale digital painting",
  },
  {
    ko: "빈티지 천문 관측실에서 별지도를 펼친 탐험가, 디테일한 일러스트",
    en: "Explorer unrolling a star chart in a vintage observatory, detailed illustration",
  },
  {
    ko: "해저 왕국의 산호 궁전과 발광 해파리, 신비로운 수중 판타지",
    en: "Coral palace and glowing jellyfish in an undersea kingdom, mysterious underwater fantasy",
  },
  {
    ko: "주황빛 가을 숲길을 달리는 작은 증기기관차, 따뜻한 동화 삽화",
    en: "Little steam train running down an orange autumn forest path, warm storybook illustration",
  },
  {
    ko: "사이버펑크 스타일의 야시장과 네온 간판, 비에 젖은 거리 풍경",
    en: "Cyberpunk night market with neon signs, rain-soaked street scene",
  },
  {
    ko: "거대한 고래가 하늘을 유영하는 초현실적인 도시 풍경",
    en: "Giant whale swimming through the sky over a city, surreal cityscape",
  },
  {
    ko: "벚꽃이 흩날리는 한옥 정원에서 차를 마시는 여우 요괴, 감성 일러스트",
    en: "Fox spirit drinking tea in a hanok garden with falling cherry blossoms, moody illustration",
  },
  {
    ko: "우주 정거장 창밖으로 보이는 토성과 우주선 도킹 장면, 리얼한 SF 아트",
    en: "Saturn and a docking spaceship seen from a space station window, realistic sci-fi art",
  },
  {
    ko: "중세 마법 공방에서 빛나는 물약을 만드는 연금술사, 디테일한 판타지",
    en: "Alchemist brewing glowing potions in a medieval magic workshop, detailed fantasy",
  },
  {
    ko: "햇살이 스며드는 유럽 골목의 플라워숍, 영화 같은 사진 스타일",
    en: "Sunlit flower shop in a European alley, cinematic photo style",
  },
  {
    ko: "거대한 버섯 숲 속에 숨겨진 요정 마을, 컬러풀한 판타지 배경",
    en: "Fairy village hidden in a giant mushroom forest, colorful fantasy backdrop",
  },
  {
    ko: "레트로 미래풍 주방에서 요리하는 로봇 셰프, 1960년대 SF 감성",
    en: "Robot chef cooking in a retro-futuristic kitchen, 1960s sci-fi vibe",
  },
  {
    ko: "눈 덮인 산맥 위를 비행하는 드래곤과 기수, 장대한 판타지 장면",
    en: "Dragon and rider flying over snowy mountains, epic fantasy scene",
  },
  {
    ko: "바닷가 절벽 끝 유리 카페에서 보는 폭풍 전야의 하늘, 감성적인 풍경",
    en: "Stormy sky seen from a glass café on a seaside cliff, moody landscape",
  },
  {
    ko: "네온 핑크와 블루 조명의 롤러스케이트장, 80년대 레트로 포스터",
    en: "Roller rink lit in neon pink and blue, 80s retro poster",
  },
  {
    ko: "황금빛 밀밭 한가운데 놓인 오래된 피아노, 서정적인 초현실주의",
    en: "Old piano in the middle of a golden wheat field, lyrical surrealism",
  },
  {
    ko: "검은 모래 해변 위에 추락한 우주선, 영화 콘셉트 아트",
    en: "Spaceship crashed on a black sand beach, film concept art",
  },
  {
    ko: "형광빛 식물이 자라는 외계 정글 탐험 장면, 디테일한 SF 일러스트",
    en: "Exploring an alien jungle of glowing plants, detailed sci-fi illustration",
  },
  {
    ko: "비단옷을 입은 호랑이 왕이 앉아 있는 동양 판타지 궁전",
    en: "Tiger king in silk robes seated in an East Asian fantasy palace",
  },
  {
    ko: "한밤중 텅 빈 놀이공원 회전목마, 몽환적이고 약간 쓸쓸한 분위기",
    en: "Empty carousel at an amusement park at midnight, dreamy and a little lonely",
  },
  {
    ko: "공중에 떠 있는 섬과 폭포가 이어진 판타지 월드, 매트 페인팅 스타일",
    en: "Fantasy world of floating islands linked by waterfalls, matte painting style",
  },
  {
    ko: "따뜻한 조명 아래 책과 커피가 놓인 겨울 오두막 내부, 아늑한 감성",
    en: "Winter cabin interior with books and coffee under warm light, cozy mood",
  },
  {
    ko: "달빛을 받으며 춤추는 백조 무리, 우아한 발레 콘셉트 아트",
    en: "Flock of swans dancing in the moonlight, elegant ballet concept art",
  },
  {
    ko: "거대한 시계 장치로 움직이는 스팀펑크 도시 전경",
    en: "Panorama of a steampunk city driven by giant clockwork",
  },
  {
    ko: "은하수를 가로지르는 유리 열차 내부, 럭셔리한 미래 여행 장면",
    en: "Inside a glass train crossing the Milky Way, luxurious future travel scene",
  },
  {
    ko: "형형색색 우산으로 가득한 유럽 광장, 밝고 경쾌한 여행 사진 스타일",
    en: "European plaza full of colorful umbrellas, bright and cheerful travel photo style",
  },
  {
    ko: "기계 날개를 단 천사가 내려오는 종말 후 도시, 다크 판타지",
    en: "Angel with mechanical wings descending on a post-apocalyptic city, dark fantasy",
  },
  {
    ko: "작은 마녀의 방 안에 떠다니는 촛불과 마법 도구들, 아기자기한 일러스트",
    en: "Candles and magic tools floating in a little witch's room, charming illustration",
  },
  {
    ko: "푸른 새벽 바다에서 등대를 지키는 외로운 로봇, 시네마틱 감성",
    en: "Lonely robot keeping a lighthouse on a blue dawn sea, cinematic mood",
  },
  {
    ko: "햇빛이 부서지는 수영장 물결 위 플로팅 브런치, 럭셔리 광고 사진",
    en: "Floating brunch on sparkling pool water, luxury ad photo",
  },
  {
    ko: "숲속 호수 위에 떠 있는 유리 돔 호텔, 평화로운 여행 포스터",
    en: "Glass dome hotel floating on a forest lake, peaceful travel poster",
  },
  {
    ko: "눈보라 속 붉은 망토를 두른 사냥꾼, 강렬한 판타지 캐릭터 아트",
    en: "Hunter in a red cloak in a snowstorm, striking fantasy character art",
  },
  {
    ko: "과일과 꽃으로 장식된 환상적인 애프터눈 티 테이블, 하이엔드 푸드 스타일",
    en: "Fantastical afternoon tea table decorated with fruit and flowers, high-end food styling",
  },
  {
    ko: "거대한 도서관 계단을 오르는 고양이 마법사, 판타지 북커버 일러스트",
    en: "Cat wizard climbing the stairs of a giant library, fantasy book cover illustration",
  },
  {
    ko: "우주복을 입고 달 표면에서 피크닉하는 가족, 유쾌한 SF 장면",
    en: "Family in spacesuits having a picnic on the moon, playful sci-fi scene",
  },
  {
    ko: "파스텔 톤 구름 위에 앉아 그림을 그리는 천사, 부드러운 동화풍",
    en: "Angel painting while sitting on pastel clouds, soft fairy-tale style",
  },
  {
    ko: "비 오는 밤 택시 창문에 비친 도시 네온사인, 감성적인 시네마 사진",
    en: "City neon reflected in a taxi window on a rainy night, moody cinematic photo",
  },
  {
    ko: "전통 시장 골목을 누비는 작은 배달 드론들, 한국적 미래 도시 풍경",
    en: "Tiny delivery drones weaving through a traditional market alley, Korean futuristic cityscape",
  },
  {
    ko: "거울로 이루어진 미로 한가운데 선 무희, 예술적인 패션 화보",
    en: "Dancer standing in the middle of a mirror maze, artistic fashion editorial",
  },
  {
    ko: "붉은 행성 지평선 위로 떠오르는 두 개의 태양, 장엄한 SF 배경",
    en: "Two suns rising over the horizon of a red planet, epic sci-fi backdrop",
  },
  {
    ko: "봄꽃으로 가득한 언덕 위 풍차 마을, 밝고 평화로운 유럽풍 풍경",
    en: "Windmill village on a hill covered in spring flowers, bright and peaceful European landscape",
  },
  {
    ko: "고대 신전 내부를 밝히는 푸른 불꽃과 룬 문자, 미스터리 판타지",
    en: "Blue flames and runes lighting an ancient temple interior, mystery fantasy",
  },
  {
    ko: "도심 옥상 정원에서 재즈를 연주하는 밴드, 세련된 야경 포스터",
    en: "Band playing jazz in a downtown rooftop garden, stylish night poster",
  },
  {
    ko: "유리병 안에 담긴 작은 바다와 등대, 미니어처 판타지 아트",
    en: "Tiny ocean and lighthouse inside a glass bottle, miniature fantasy art",
  },
  {
    ko: "보랏빛 석양 아래 사막을 건너는 유목 상단과 낙타, 시네마틱 풍경",
    en: "Nomad caravan and camels crossing the desert under a purple sunset, cinematic landscape",
  },
  {
    ko: "초거대 나무 줄기 안에 지어진 엘프 마을, 정교한 판타지 배경",
    en: "Elf village built inside the trunk of a colossal tree, intricate fantasy backdrop",
  },
  {
    ko: "빗속에서 투명 우산을 쓴 소녀와 빛나는 네온 잉어, 몽환적 일러스트",
    en: "Girl with a clear umbrella in the rain and glowing neon koi, dreamy illustration",
  },
  {
    ko: "화성 식민지 온실에서 자라는 거대한 토마토와 우주 농부들, 미래 콘셉트 아트",
    en: "Giant tomatoes and space farmers in a Mars colony greenhouse, futuristic concept art",
  },
  {
    ko: "햇살 비치는 베이커리에서 갓 구운 크루아상과 커피, 따뜻한 광고 사진",
    en: "Fresh croissants and coffee in a sunlit bakery, warm ad photo",
  },
  {
    ko: "깊은 밤 오래된 극장 무대 위 붉은 커튼과 한 줄기 스포트라이트",
    en: "Red curtains and a single spotlight on an old theater stage late at night",
  },
  {
    ko: "구름 바다 위를 항해하는 목조 비행선 함대, 장대한 모험 판타지",
    en: "Fleet of wooden airships sailing a sea of clouds, epic adventure fantasy",
  },
  {
    ko: "푸른 수정 동굴 내부를 탐험하는 모험가들, 하이 디테일 판타지",
    en: "Adventurers exploring a blue crystal cave, highly detailed fantasy",
  },
  {
    ko: "복고풍 다이너에서 밀크셰이크를 마시는 로봇 커플, 유쾌한 레트로 SF",
    en: "Robot couple sharing a milkshake at a retro diner, playful retro sci-fi",
  },
  {
    ko: "겨울 축제의 아이스 조각 공원과 오로라 하늘, 반짝이는 야경",
    en: "Ice sculpture park at a winter festival under an aurora sky, sparkling night scene",
  },
  {
    ko: "검은 고양이가 지키는 마법 약초 상점, 동화책 같은 판타지 일러스트",
    en: "Magic herb shop guarded by a black cat, storybook fantasy illustration",
  },
  {
    ko: "황금 장식의 비밀 정원에서 춤추는 공작새, 화려한 판타지 화보",
    en: "Peacock dancing in a gilded secret garden, lavish fantasy editorial",
  },
  {
    ko: "거대한 파도 위를 가르는 미래형 서핑보드, 역동적인 액션 포스터",
    en: "Futuristic surfboard slicing through a giant wave, dynamic action poster",
  },
  {
    ko: "달빛이 내려앉은 대나무 숲과 떠다니는 반딧불, 고요한 동양풍 배경",
    en: "Moonlit bamboo forest with drifting fireflies, serene East Asian backdrop",
  },
  {
    ko: "사이버 도시 상공을 순찰하는 드론 경찰과 홀로그램 광고판",
    en: "Drone police patrolling above a cyber city with holographic billboards",
  },
  {
    ko: "호수 위 안개 속에 잠긴 고딕 성, 미스터리한 다크 판타지 풍경",
    en: "Gothic castle shrouded in mist over a lake, mysterious dark fantasy landscape",
  },
  {
    ko: "한여름 해변의 야자수와 파스텔 톤 아이스크림 트럭, 밝은 여행 포스터",
    en: "Palm trees and a pastel ice cream truck on a midsummer beach, bright travel poster",
  },
  {
    ko: "작은 행성 위에 세워진 미니어처 도시와 구름, 귀여운 디오라마 스타일",
    en: "Miniature city and clouds on a tiny planet, cute diorama style",
  },
  {
    ko: "연꽃 위에 앉아 명상하는 기계 승려, 초현실적 동양 SF 아트",
    en: "Mechanical monk meditating on a lotus flower, surreal East Asian sci-fi art",
  },
  {
    ko: "별빛이 쏟아지는 들판에서 바이올린을 연주하는 소년, 서정적 일러스트",
    en: "Boy playing violin in a field under a shower of stars, lyrical illustration",
  },
  {
    ko: "깊은 심해를 비추는 잠수정과 고대 유적, 탐험 다큐 스타일 콘셉트",
    en: "Submersible lighting up ancient ruins in the deep sea, documentary-style exploration concept",
  },
  {
    ko: "석양의 루프탑 바에서 칵테일을 즐기는 사람들, 세련된 라이프스타일 화보",
    en: "People enjoying cocktails at a rooftop bar at sunset, stylish lifestyle editorial",
  },
  {
    ko: "증기와 톱니바퀴로 가득한 스팀펑크 연구소 내부, 정밀한 디테일",
    en: "Steampunk laboratory full of steam and gears, fine detail",
  },
  {
    ko: "환한 봄날 자전거 바구니에 꽃을 담고 달리는 소녀, 감성적인 일러스트",
    en: "Girl riding a bike with flowers in the basket on a bright spring day, heartfelt illustration",
  },
  {
    ko: "녹색 행성 고리 아래 펼쳐진 외계 사원, 장엄한 SF 매트 페인팅",
    en: "Alien temple beneath the rings of a green planet, epic sci-fi matte painting",
  },
  {
    ko: "도시 지하철역을 점령한 정글 식물들, 포스트 아포칼립스 풍경",
    en: "Jungle plants taking over a city subway station, post-apocalyptic scene",
  },
  {
    ko: "한밤의 온천 마을 골목과 피어오르는 김, 일본 감성 시네마 사진",
    en: "Late-night hot spring town alley with rising steam, Japanese cinematic photo",
  },
  {
    ko: "유리 돔 아래 열리는 미래 패션쇼 런웨이, 하이엔드 콘셉트 화보",
    en: "Futuristic fashion show runway under a glass dome, high-end concept editorial",
  },
  {
    ko: "번개가 치는 절벽 위 등대와 몰아치는 파도, 드라마틱한 풍경화",
    en: "Lighthouse on a cliff with lightning and crashing waves, dramatic landscape painting",
  },
  {
    ko: "하늘섬 폭포 옆에서 피크닉하는 모험가들, 밝은 판타지 일러스트",
    en: "Adventurers picnicking by a sky island waterfall, bright fantasy illustration",
  },
  {
    ko: "초콜릿과 딸기로 장식된 화려한 디저트 타워, 푸드 스타일링 사진",
    en: "Lavish dessert tower decorated with chocolate and strawberries, food styling photo",
  },
  {
    ko: "거대한 기계 새가 날아오르는 고대 사막 유적지, 에픽 판타지 SF",
    en: "Ancient desert ruins as a giant mechanical bird takes flight, epic fantasy sci-fi",
  },
  {
    ko: "벚꽃잎이 떠다니는 강 위의 작은 나룻배, 서정적인 봄 풍경",
    en: "Small rowboat on a river with drifting cherry blossom petals, lyrical spring scene",
  },
  {
    ko: "노란 비옷을 입은 아이와 우산 쓴 오리들, 귀여운 동화풍 그림",
    en: "Child in a yellow raincoat with ducks holding umbrellas, cute storybook art",
  },
  {
    ko: "미래 병원 수술실 안을 비추는 푸른 홀로그램 인터페이스",
    en: "Blue holographic interface lighting a futuristic hospital operating room",
  },
  {
    ko: "우주 엘리베이터 내부에서 내려다본 지구 야경, 압도적인 SF 장면",
    en: "Earth at night seen from inside a space elevator, breathtaking sci-fi scene",
  },
  {
    ko: "안개 낀 초원 위를 달리는 야생마 떼, 내셔널지오그래픽 스타일 사진",
    en: "Wild horses running across a misty meadow, National Geographic-style photo",
  },
  {
    ko: "초현실적인 거대 달 아래 펼쳐진 라벤더 밭, 몽환적인 풍경 아트",
    en: "Lavender field under a surreal giant moon, dreamy landscape art",
  },
  {
    ko: "유리 공방에서 불꽃으로 꽃병을 만드는 장인, 따뜻한 다큐 감성",
    en: "Artisan shaping a vase with fire in a glassblowing studio, warm documentary feel",
  },
  {
    ko: "한겨울 벽난로 앞에서 잠든 강아지와 뜨개질 바구니, 포근한 실내 장면",
    en: "Puppy asleep by the fireplace next to a knitting basket in midwinter, cozy indoor scene",
  },
  {
    ko: "비밀 요원 분위기의 검은 정장 고양이, 영화 포스터 스타일 캐릭터 아트",
    en: "Cat in a black suit with a secret agent vibe, movie poster-style character art",
  },
  {
    ko: "푸른 산호초 사이를 헤엄치는 바다거북과 열대어, 생생한 수중 사진",
    en: "Sea turtle and tropical fish swimming through a blue coral reef, vivid underwater photo",
  },
  {
    ko: "중세 시장 광장에서 공연하는 음유시인과 군중, 활기찬 판타지 씬",
    en: "Bard performing for a crowd in a medieval market square, lively fantasy scene",
  },
  {
    ko: "서리가 내린 유리창 너머로 보이는 크리스마스 마켓, 따뜻한 겨울 감성",
    en: "Christmas market seen through a frosted window, warm winter mood",
  },
  {
    ko: "기하학적인 흰색 계단과 그림자로 이루어진 미니멀 아트 공간",
    en: "Minimal art space made of geometric white stairs and shadows",
  },
  {
    ko: "황혼의 숲에서 빛나는 뿔을 가진 사슴, 신비로운 판타지 생명체",
    en: "Deer with glowing antlers in a twilight forest, mystical fantasy creature",
  },
  {
    ko: "노을빛 활주로를 이륙하는 복고풍 여객기, 빈티지 여행 포스터",
    en: "Retro airliner taking off from a sunset runway, vintage travel poster",
  },
  {
    ko: "열기구 축제가 펼쳐진 새벽 하늘과 산맥, 밝고 환상적인 풍경",
    en: "Hot air balloon festival over mountains in the dawn sky, bright fantastical landscape",
  },
  {
    ko: "검은 배경 위에 떠 있는 화려한 열대 꽃다발, 럭셔리 플로럴 화보",
    en: "Vibrant tropical bouquet floating on a black background, luxury floral editorial",
  },
  {
    ko: "사막의 유리 궁전 안에서 열린 왕실 만찬, 웅장한 판타지 콘셉트 아트",
    en: "Royal banquet in a glass palace in the desert, grand fantasy concept art",
  },
];
