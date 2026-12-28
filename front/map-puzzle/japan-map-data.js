'use strict';

(function (global) {
  const JAPAN_REGIONS = {
    hokkaido: {
      id: 'hokkaido',
      name: { ja: '北海道', en: 'Hokkaido' },
      colorVar: '--region-hokkaido'
    },
    tohoku: {
      id: 'tohoku',
      name: { ja: '東北', en: 'Tohoku' },
      colorVar: '--region-tohoku'
    },
    kanto: {
      id: 'kanto',
      name: { ja: '関東', en: 'Kanto' },
      colorVar: '--region-kanto'
    },
    chubu: {
      id: 'chubu',
      name: { ja: '中部', en: 'Chubu' },
      colorVar: '--region-chubu'
    },
    kansai: {
      id: 'kansai',
      name: { ja: '近畿', en: 'Kansai' },
      colorVar: '--region-kansai'
    },
    chugoku: {
      id: 'chugoku',
      name: { ja: '中国', en: 'Chugoku' },
      colorVar: '--region-chugoku'
    },
    shikoku: {
      id: 'shikoku',
      name: { ja: '四国', en: 'Shikoku' },
      colorVar: '--region-shikoku'
    },
    kyushu: {
      id: 'kyushu',
      name: { ja: '九州・沖縄', en: 'Kyushu & Okinawa' },
      colorVar: '--region-kyushu'
    }
  };

  // Real-geography-referenced simplified 47-prefecture SVG polygons (viewBox 0 0 1000 1000)
  // Okinawa is placed in the top-left inset frame with divider lines.
  const JAPAN_PREFECTURES = [
    {
      code: '01',
      id: 'jp-01',
      region: 'hokkaido',
      name: { ja: '北海道', en: 'Hokkaido' },
      capital: { ja: '札幌市', en: 'Sapporo' },
      decoys: [
        { ja: '函館市', en: 'Hakodate' },
        { ja: '旭川市', en: 'Asahikawa' },
        { ja: '釧路市', en: 'Kushiro' }
      ],
      trivia: {
        ja: '日本の総面積の約22%を占める最大の都道府県です。',
        en: 'Hokkaido accounts for about 22% of Japan\'s total land area.'
      },
      isSmall: false,
      center: { x: 805, y: 158 },
      path: 'M 776 42 L 802 68 L 844 104 L 892 126 L 944 114 L 938 142 L 952 162 L 916 178 L 876 196 L 846 218 L 822 246 L 804 226 L 784 202 L 758 206 L 748 228 L 728 242 L 704 268 L 688 260 L 696 232 L 714 214 L 704 190 L 728 176 L 748 164 L 760 128 L 762 82 Z'
    },
    {
      code: '02',
      id: 'jp-02',
      region: 'tohoku',
      name: { ja: '青森県', en: 'Aomori' },
      capital: { ja: '青森市', en: 'Aomori' },
      decoys: [
        { ja: '八戸市', en: 'Hachinohe' },
        { ja: '弘前市', en: 'Hirosaki' },
        { ja: 'むつ市', en: 'Mutsu' }
      ],
      trivia: {
        ja: 'りんごの生産量が日本一で、全国の約6割を占めます。',
        en: 'Aomori produces around 60% of all apples grown in Japan.'
      },
      isSmall: false,
      center: { x: 742, y: 312 },
      path: 'M 716 284 L 732 280 L 744 294 L 754 274 L 774 282 L 768 304 L 780 326 L 768 340 L 744 334 L 714 338 L 702 324 L 708 302 Z'
    },
    {
      code: '03',
      id: 'jp-03',
      region: 'tohoku',
      name: { ja: '岩手県', en: 'Iwate' },
      capital: { ja: '盛岡市', en: 'Morioka' },
      decoys: [
        { ja: '一関市', en: 'Ichinoseki' },
        { ja: '奥州市', en: 'Oshu' },
        { ja: '宮古市', en: 'Miyako' }
      ],
      trivia: {
        ja: '都道府県の中で北海道に次いで2番目に広い面積を持ちます。',
        en: 'Iwate is the second-largest prefecture in Japan after Hokkaido.'
      },
      isSmall: false,
      center: { x: 760, y: 382 },
      path: 'M 744 334 L 768 340 L 782 356 L 788 394 L 776 426 L 746 426 L 736 402 L 736 364 Z'
    },
    {
      code: '04',
      id: 'jp-04',
      region: 'tohoku',
      name: { ja: '宮城県', en: 'Miyagi' },
      capital: { ja: '仙台市', en: 'Sendai' },
      decoys: [
        { ja: '石巻市', en: 'Ishinomaki' },
        { ja: '気仙沼市', en: 'Kesennuma' },
        { ja: '塩竈市', en: 'Shiogama' }
      ],
      trivia: {
        ja: '仙台市は「杜の都」として知られる東北最大の政令指定都市です。',
        en: 'Sendai, known as the City of Trees, is Tohoku\'s largest city.'
      },
      isSmall: false,
      center: { x: 750, y: 454 },
      path: 'M 746 426 L 776 426 L 772 454 L 758 474 L 744 484 L 728 474 L 726 446 L 736 426 Z'
    },
    {
      code: '05',
      id: 'jp-05',
      region: 'tohoku',
      name: { ja: '秋田県', en: 'Akita' },
      capital: { ja: '秋田市', en: 'Akita' },
      decoys: [
        { ja: '横手市', en: 'Yokote' },
        { ja: '大館市', en: 'Odate' },
        { ja: '能代市', en: 'Noshiro' }
      ],
      trivia: {
        ja: '日本一深い湖「田沢湖（最大水深423.4m）」があります。',
        en: 'Lake Tazawa in Akita is the deepest lake in Japan at 423.4 m.'
      },
      isSmall: false,
      center: { x: 712, y: 382 },
      path: 'M 714 338 L 744 334 L 736 364 L 736 402 L 726 422 L 696 418 L 692 386 L 686 374 L 698 362 L 702 338 Z'
    },
    {
      code: '06',
      id: 'jp-06',
      region: 'tohoku',
      name: { ja: '山形県', en: 'Yamagata' },
      capital: { ja: '山形市', en: 'Yamagata' },
      decoys: [
        { ja: '鶴岡市', en: 'Tsuruoka' },
        { ja: '酒田市', en: 'Sakata' },
        { ja: '米沢市', en: 'Yonezawa' }
      ],
      trivia: {
        ja: 'さくらんぼの生産量が全国の約7割を占める果樹王国です。',
        en: 'Yamagata grows roughly 70% of Japan\'s cherries.'
      },
      isSmall: false,
      center: { x: 706, y: 452 },
      path: 'M 696 418 L 726 422 L 736 426 L 726 446 L 728 474 L 710 486 L 692 480 L 688 450 Z'
    },
    {
      code: '07',
      id: 'jp-07',
      region: 'tohoku',
      name: { ja: '福島県', en: 'Fukushima' },
      capital: { ja: '福島市', en: 'Fukushima' },
      decoys: [
        { ja: '郡山市', en: 'Koriyama' },
        { ja: 'いわき市', en: 'Iwaki' },
        { ja: '会津若松市', en: 'Aizuwakamatsu' }
      ],
      trivia: {
        ja: '全国で3番目に広い面積を持ち、浜通り・中通り・会津の3地域に分かれます。',
        en: 'Japan\'s third-largest prefecture, divided into three distinct regions.'
      },
      isSmall: false,
      center: { x: 716, y: 512 },
      path: 'M 692 480 L 710 486 L 728 474 L 744 484 L 750 518 L 744 540 L 706 538 L 678 534 L 676 508 L 688 494 Z'
    },
    {
      code: '08',
      id: 'jp-08',
      region: 'kanto',
      name: { ja: '茨城県', en: 'Ibaraki' },
      capital: { ja: '水戸市', en: 'Mito' },
      decoys: [
        { ja: 'つくば市', en: 'Tsukuba' },
        { ja: '日立市', en: 'Hitachi' },
        { ja: '土浦市', en: 'Tsuchiura' }
      ],
      trivia: {
        ja: '日本で2番目に大きい湖「霞ヶ浦」と研究学園都市つくばを擁します。',
        en: 'Home to Lake Kasumigaura, Japan\'s second-largest lake, and Tsukuba Science City.'
      },
      isSmall: false,
      center: { x: 726, y: 572 },
      path: 'M 716 538 L 744 540 L 742 572 L 746 604 L 726 606 L 712 590 L 708 564 Z'
    },
    {
      code: '09',
      id: 'jp-09',
      region: 'kanto',
      name: { ja: '栃木県', en: 'Tochigi' },
      capital: { ja: '宇都宮市', en: 'Utsunomiya' },
      decoys: [
        { ja: '足利市', en: 'Ashikaga' },
        { ja: '小山市', en: 'Oyama' },
        { ja: '日光市', en: 'Nikko' }
      ],
      trivia: {
        ja: 'いちごの生産量が長年日本一で、世界遺産「日光の社寺」もあります。',
        en: 'Japan\'s top strawberry producer and home to the UNESCO shrines of Nikko.'
      },
      isSmall: false,
      center: { x: 694, y: 562 },
      path: 'M 678 534 L 716 538 L 708 564 L 712 590 L 684 588 L 674 568 Z'
    },
    {
      code: '10',
      id: 'jp-10',
      region: 'kanto',
      name: { ja: '群馬県', en: 'Gunma' },
      capital: { ja: '前橋市', en: 'Maebashi' },
      decoys: [
        { ja: '高崎市', en: 'Takasaki' },
        { ja: '太田市', en: 'Ota' },
        { ja: '伊勢崎市', en: 'Isesaki' }
      ],
      trivia: {
        ja: '草津温泉や伊香保温泉など名湯が多く、こんにゃく芋の生産量は全国9割以上です。',
        en: 'Famous for Kusatsu Onsen and producing over 90% of Japan\'s konjac.'
      },
      isSmall: false,
      center: { x: 656, y: 570 },
      path: 'M 644 546 L 678 534 L 674 568 L 684 588 L 656 592 L 636 584 L 634 562 Z'
    },
    {
      code: '11',
      id: 'jp-11',
      region: 'kanto',
      name: { ja: '埼玉県', en: 'Saitama' },
      capital: { ja: 'さいたま市', en: 'Saitama' },
      decoys: [
        { ja: '川口市', en: 'Kawaguchi' },
        { ja: '川越市', en: 'Kawagoe' },
        { ja: '所沢市', en: 'Tokorozawa' }
      ],
      trivia: {
        ja: '「小江戸」川越や鉄道博物館があり、快晴日数の多さでも知られます。',
        en: 'Known for historic "Little Edo" Kawagoe and having among the most sunny days in Japan.'
      },
      isSmall: true,
      center: { x: 678, y: 604 },
      path: 'M 656 592 L 684 588 L 712 590 L 706 614 L 674 616 L 650 612 Z'
    },
    {
      code: '12',
      id: 'jp-12',
      region: 'kanto',
      name: { ja: '千葉県', en: 'Chiba' },
      capital: { ja: '千葉市', en: 'Chiba' },
      decoys: [
        { ja: '船橋市', en: 'Funabashi' },
        { ja: '松戸市', en: 'Matsudo' },
        { ja: '柏市', en: 'Kashiwa' }
      ],
      trivia: {
        ja: '落花生や醤油の生産が盛んで、日本の空の玄関口・成田国際空港があります。',
        en: 'Major producer of peanuts and soy sauce, and home to Narita International Airport.'
      },
      isSmall: false,
      center: { x: 726, y: 632 },
      path: 'M 712 590 L 726 606 L 746 604 L 748 624 L 736 658 L 714 666 L 708 644 L 718 628 L 706 614 Z'
    },
    {
      code: '13',
      id: 'jp-13',
      region: 'kanto',
      name: { ja: '東京都', en: 'Tokyo' },
      capital: { ja: '新宿区（東京）', en: 'Tokyo (Shinjuku)' },
      decoys: [
        { ja: '八王子市', en: 'Hachioji' },
        { ja: '立川市', en: 'Tachikawa' },
        { ja: '町田市', en: 'Machida' }
      ],
      trivia: {
        ja: '全国で3番目に小さい面積ながら、日本の総人口の約1割が暮らしています。',
        en: 'Despite being Japan\'s third-smallest prefecture, over 10% of the nation lives here.'
      },
      isSmall: true,
      center: { x: 682, y: 626 },
      path: 'M 650 612 L 674 616 L 706 614 L 704 632 L 678 634 L 654 628 Z'
    },
    {
      code: '14',
      id: 'jp-14',
      region: 'kanto',
      name: { ja: '神奈川県', en: 'Kanagawa' },
      capital: { ja: '横浜市', en: 'Yokohama' },
      decoys: [
        { ja: '川崎市', en: 'Kawasaki' },
        { ja: '相模原市', en: 'Sagamihara' },
        { ja: '横須賀市', en: 'Yokosuka' }
      ],
      trivia: {
        ja: '横浜・川崎・相模原と3つの政令指定都市を持つ唯一の都道府県です。',
        en: 'The only prefecture in Japan with three ordinance-designated cities.'
      },
      isSmall: true,
      center: { x: 680, y: 648 },
      path: 'M 654 628 L 678 634 L 704 632 L 700 656 L 682 664 L 664 656 L 656 644 Z'
    },
    {
      code: '15',
      id: 'jp-15',
      region: 'chubu',
      name: { ja: '新潟県', en: 'Niigata' },
      capital: { ja: '新潟市', en: 'Niigata' },
      decoys: [
        { ja: '長岡市', en: 'Nagaoka' },
        { ja: '上越市', en: 'Joetsu' },
        { ja: '三条市', en: 'Sanjo' }
      ],
      trivia: {
        ja: '日本一長い川「信濃川」が流れ、コシヒカリなど米どころとして有名です。',
        en: 'Traversed by the Shinano River, Japan\'s longest, and famous for Koshihikari rice.'
      },
      isSmall: false,
      center: { x: 648, y: 516 },
      path: 'M 676 468 L 692 480 L 688 494 L 676 508 L 678 534 L 644 546 L 614 550 L 602 538 L 622 518 L 650 494 Z'
    },
    {
      code: '16',
      id: 'jp-16',
      region: 'chubu',
      name: { ja: '富山県', en: 'Toyama' },
      capital: { ja: '富山市', en: 'Toyama' },
      decoys: [
        { ja: '高岡市', en: 'Takaoka' },
        { ja: '射水市', en: 'Imizu' },
        { ja: '魚津市', en: 'Uozu' }
      ],
      trivia: {
        ja: '立山連峰と深い富山湾の標高差は約4,000mに達します。',
        en: 'Elevation drops roughly 4,000 m from the Tateyama peaks to deep Toyama Bay.'
      },
      isSmall: false,
      center: { x: 580, y: 554 },
      path: 'M 564 542 L 602 538 L 606 566 L 580 574 L 560 564 Z'
    },
    {
      code: '17',
      id: 'jp-17',
      region: 'chubu',
      name: { ja: '石川県', en: 'Ishikawa' },
      capital: { ja: '金沢市', en: 'Kanazawa' },
      decoys: [
        { ja: '白山市', en: 'Hakusan' },
        { ja: '小松市', en: 'Komatsu' },
        { ja: '七尾市', en: 'Nanao' }
      ],
      trivia: {
        ja: '日本三名園の兼六園があり、日本の金箔生産の98%以上を占めます。',
        en: 'Home to Kenrokuen Garden and over 98% of Japan\'s gold leaf production.'
      },
      isSmall: false,
      center: { x: 544, y: 552 },
      path: 'M 556 504 L 570 508 L 564 542 L 560 564 L 542 586 L 526 576 L 540 546 L 542 520 Z'
    },
    {
      code: '18',
      id: 'jp-18',
      region: 'chubu',
      name: { ja: '福井県', en: 'Fukui' },
      capital: { ja: '福井市', en: 'Fukui' },
      decoys: [
        { ja: '敦賀市', en: 'Tsuruga' },
        { ja: '坂井市', en: 'Sakai' },
        { ja: '鯖江市', en: 'Sabae' }
      ],
      trivia: {
        ja: '恐竜化石の発掘数が日本一で、鯖江市はめがねフレーム生産の聖地です。',
        en: 'Japan\'s top site for dinosaur fossils, and Sabae leads in eyeglass frames.'
      },
      isSmall: false,
      center: { x: 520, y: 604 },
      path: 'M 526 576 L 542 586 L 546 610 L 518 622 L 496 624 L 496 606 L 516 594 Z'
    },
    {
      code: '19',
      id: 'jp-19',
      region: 'chubu',
      name: { ja: '山梨県', en: 'Yamanashi' },
      capital: { ja: '甲府市', en: 'Kofu' },
      decoys: [
        { ja: '富士吉田市', en: 'Fujiyoshida' },
        { ja: '甲斐市', en: 'Kai' },
        { ja: '南アルプス市', en: 'Minami-Alps' }
      ],
      trivia: {
        ja: 'ぶどうと桃の生産量が日本一で、富士五湖を擁する内陸県です。',
        en: 'Japan\'s leading producer of grapes and peaches, home to the Fuji Five Lakes.'
      },
      isSmall: false,
      center: { x: 642, y: 632 },
      path: 'M 624 612 L 650 612 L 654 628 L 656 644 L 634 652 L 620 636 Z'
    },
    {
      code: '20',
      id: 'jp-20',
      region: 'chubu',
      name: { ja: '長野県', en: 'Nagano' },
      capital: { ja: '長野市', en: 'Nagano' },
      decoys: [
        { ja: '松本市', en: 'Matsumoto' },
        { ja: '上田市', en: 'Ueda' },
        { ja: '飯田市', en: 'Iida' }
      ],
      trivia: {
        ja: '全国最多の8つの県と隣接し、「日本の屋根」と呼ばれる日本アルプスが連なります。',
        en: 'Borders eight prefectures—the most in Japan—and spans the Japanese Alps.'
      },
      isSmall: false,
      center: { x: 616, y: 598 },
      path: 'M 602 538 L 614 550 L 644 546 L 634 562 L 636 584 L 656 592 L 650 612 L 624 612 L 620 636 L 604 652 L 590 638 L 596 598 L 606 566 Z'
    },
    {
      code: '21',
      id: 'jp-21',
      region: 'chubu',
      name: { ja: '岐阜県', en: 'Gifu' },
      capital: { ja: '岐阜市', en: 'Gifu' },
      decoys: [
        { ja: '大垣市', en: 'Ogaki' },
        { ja: '高山市', en: 'Takayama' },
        { ja: '各務原市', en: 'Kakamigahara' }
      ],
      trivia: {
        ja: '世界遺産の白川郷があり、高山市は日本一広い面積を持つ市です。',
        en: 'Home to UNESCO-listed Shirakawa-go and Takayama, Japan\'s largest city by area.'
      },
      isSmall: false,
      center: { x: 568, y: 608 },
      path: 'M 560 564 L 580 574 L 606 566 L 596 598 L 590 638 L 564 646 L 544 636 L 546 610 L 542 586 Z'
    },
    {
      code: '22',
      id: 'jp-22',
      region: 'chubu',
      name: { ja: '静岡県', en: 'Shizuoka' },
      capital: { ja: '静岡市', en: 'Shizuoka' },
      decoys: [
        { ja: '浜松市', en: 'Hamamatsu' },
        { ja: '沼津市', en: 'Numazu' },
        { ja: '富士市', en: 'Fuji' }
      ],
      trivia: {
        ja: '日本最高峰の富士山と日本一深い駿河湾を擁し、緑茶の名産地です。',
        en: 'Home to Mt. Fuji, Japan\'s deepest bay (Suruga), and famed green tea fields.'
      },
      isSmall: false,
      center: { x: 632, y: 672 },
      path: 'M 604 652 L 620 636 L 634 652 L 656 644 L 664 656 L 662 686 L 646 688 L 646 668 L 624 686 L 598 690 L 594 668 Z'
    },
    {
      code: '23',
      id: 'jp-23',
      region: 'chubu',
      name: { ja: '愛知県', en: 'Aichi' },
      capital: { ja: '名古屋市', en: 'Nagoya' },
      decoys: [
        { ja: '豊田市', en: 'Toyota' },
        { ja: '岡崎市', en: 'Okazaki' },
        { ja: '豊橋市', en: 'Toyohashi' }
      ],
      trivia: {
        ja: '自動車産業を中心に製造品出荷額が40年以上連続で日本一です。',
        en: 'Japan\'s top manufacturing hub for over 40 years, centered on the auto industry.'
      },
      isSmall: false,
      center: { x: 568, y: 668 },
      path: 'M 544 636 L 564 646 L 590 638 L 604 652 L 594 668 L 598 690 L 570 694 L 552 678 L 542 662 Z'
    },
    {
      code: '24',
      id: 'jp-24',
      region: 'kansai',
      name: { ja: '三重県', en: 'Mie' },
      capital: { ja: '津市', en: 'Tsu' },
      decoys: [
        { ja: '四日市市', en: 'Yokkaichi' },
        { ja: '伊勢市', en: 'Ise' },
        { ja: '鈴鹿市', en: 'Suzuka' }
      ],
      trivia: {
        ja: '伊勢神宮や鈴鹿サーキットがあり、県庁所在地の「津」は世界一短い地名の一つです。',
        en: 'Home to Ise Grand Shrine and Tsu, one of the shortest city names in the world.'
      },
      isSmall: false,
      center: { x: 526, y: 694 },
      path: 'M 526 654 L 542 662 L 552 678 L 544 708 L 516 734 L 502 726 L 512 696 L 514 666 Z'
    },
    {
      code: '25',
      id: 'jp-25',
      region: 'kansai',
      name: { ja: '滋賀県', en: 'Shiga' },
      capital: { ja: '大津市', en: 'Otsu' },
      decoys: [
        { ja: '彦根市', en: 'Hikone' },
        { ja: '草津市', en: 'Kusatsu' },
        { ja: '長浜市', en: 'Nagahama' }
      ],
      trivia: {
        ja: '日本最大の湖「琵琶湖」が県面積の約6分の1を占めています。',
        en: 'Lake Biwa, Japan\'s largest lake, covers roughly one-sixth of Shiga.'
      },
      isSmall: true,
      center: { x: 522, y: 642 },
      path: 'M 518 622 L 546 610 L 544 636 L 542 662 L 526 654 L 514 666 L 504 652 L 506 632 Z'
    },
    {
      code: '26',
      id: 'jp-26',
      region: 'kansai',
      name: { ja: '京都府', en: 'Kyoto' },
      capital: { ja: '京都市', en: 'Kyoto' },
      decoys: [
        { ja: '宇治市', en: 'Uji' },
        { ja: '舞鶴市', en: 'Maizuru' },
        { ja: '亀岡市', en: 'Kameoka' }
      ],
      trivia: {
        ja: '794年の平安京遷都以来、千年以上にわたり日本の文化の中心地として栄えました。',
        en: 'Served as Japan\'s imperial capital for over a thousand years since 794.'
      },
      isSmall: false,
      center: { x: 486, y: 642 },
      path: 'M 468 614 L 496 606 L 496 624 L 518 622 L 506 632 L 504 652 L 496 672 L 480 666 L 474 644 L 464 630 Z'
    },
    {
      code: '27',
      id: 'jp-27',
      region: 'kansai',
      name: { ja: '大阪府', en: 'Osaka' },
      capital: { ja: '大阪市', en: 'Osaka' },
      decoys: [
        { ja: '堺市', en: 'Sakai' },
        { ja: '東大阪市', en: 'Higashiosaka' },
        { ja: '豊中市', en: 'Toyonaka' }
      ],
      trivia: {
        ja: '全国で2番目に小さい面積ながら、西日本最大の経済・グルメ都市圏を形成します。',
        en: 'Japan\'s second-smallest prefecture by area yet western Japan\'s economic heart.'
      },
      isSmall: true,
      center: { x: 476, y: 682 },
      path: 'M 464 664 L 480 666 L 496 672 L 488 702 L 466 704 L 462 686 Z'
    },
    {
      code: '28',
      id: 'jp-28',
      region: 'kansai',
      name: { ja: '兵庫県', en: 'Hyogo' },
      capital: { ja: '神戸市', en: 'Kobe' },
      decoys: [
        { ja: '姫路市', en: 'Himeji' },
        { ja: '尼崎市', en: 'Amagasaki' },
        { ja: '西宮市', en: 'Nishinomiya' }
      ],
      trivia: {
        ja: '日本海と瀬戸内海の両方に面し、明石市を日本標準時子午線（東経135度）が通ります。',
        en: 'Faces both the Sea of Japan and Seto Inland Sea; Japan Standard Time passes through Akashi.'
      },
      isSmall: false,
      center: { x: 444, y: 652 },
      path: 'M 426 620 L 468 614 L 464 630 L 474 644 L 464 664 L 462 686 L 444 688 L 434 676 L 420 676 L 418 648 Z'
    },
    {
      code: '29',
      id: 'jp-29',
      region: 'kansai',
      name: { ja: '奈良県', en: 'Nara' },
      capital: { ja: '奈良市', en: 'Nara' },
      decoys: [
        { ja: '橿原市', en: 'Kashihara' },
        { ja: '生駒市', en: 'Ikoma' },
        { ja: '天理市', en: 'Tenri' }
      ],
      trivia: {
        ja: '法隆寺や東大寺など、国宝建造物の数が全国トップクラスです。',
        en: 'Home to Horyuji and Todaiji, boasting among the most National Treasure buildings.'
      },
      isSmall: true,
      center: { x: 498, y: 696 },
      path: 'M 496 672 L 514 666 L 512 696 L 502 726 L 486 718 L 488 702 Z'
    },
    {
      code: '30',
      id: 'jp-30',
      region: 'kansai',
      name: { ja: '和歌山県', en: 'Wakayama' },
      capital: { ja: '和歌山市', en: 'Wakayama' },
      decoys: [
        { ja: '田辺市', en: 'Tanabe' },
        { ja: '橋本市', en: 'Hashimoto' },
        { ja: '新宮市', en: 'Shingu' }
      ],
      trivia: {
        ja: 'みかんと梅の生産量が日本一で、本州最南端の潮岬があります。',
        en: 'Japan\'s top producer of mikan oranges and plums, plus Honshu\'s southernmost cape.'
      },
      isSmall: false,
      center: { x: 482, y: 734 },
      path: 'M 466 704 L 488 702 L 486 718 L 502 726 L 516 734 L 498 762 L 474 756 L 460 726 Z'
    },
    {
      code: '31',
      id: 'jp-31',
      region: 'chugoku',
      name: { ja: '鳥取県', en: 'Tottori' },
      capital: { ja: '鳥取市', en: 'Tottori' },
      decoys: [
        { ja: '米子市', en: 'Yonago' },
        { ja: '倉吉市', en: 'Kurayoshi' },
        { ja: '境港市', en: 'Sakaiminato' }
      ],
      trivia: {
        ja: '広大な鳥取砂丘で知られ、二十世紀梨や松葉ガニの名産地です。',
        en: 'Famed for the Tottori Sand Dunes, Nijisseiki pears, and snow crabs.'
      },
      isSmall: true,
      center: { x: 392, y: 634 },
      path: 'M 366 624 L 426 620 L 418 648 L 368 646 Z'
    },
    {
      code: '32',
      id: 'jp-32',
      region: 'chugoku',
      name: { ja: '島根県', en: 'Shimane' },
      capital: { ja: '松江市', en: 'Matsue' },
      decoys: [
        { ja: '出雲市', en: 'Izumo' },
        { ja: '浜田市', en: 'Hamada' },
        { ja: '益田市', en: 'Masuda' }
      ],
      trivia: {
        ja: '縁結びで有名な出雲大社や、世界遺産の石見銀山遺跡があります。',
        en: 'Home to Izumo Taisha shrine and the UNESCO-listed Iwami Ginzan silver mine.'
      },
      isSmall: false,
      center: { x: 332, y: 648 },
      path: 'M 294 662 L 324 634 L 366 624 L 368 646 L 344 662 L 306 678 Z'
    },
    {
      code: '33',
      id: 'jp-33',
      region: 'chugoku',
      name: { ja: '岡山県', en: 'Okayama' },
      capital: { ja: '岡山市', en: 'Okayama' },
      decoys: [
        { ja: '倉敷市', en: 'Kurashiki' },
        { ja: '津山市', en: 'Tsuyama' },
        { ja: '総社市', en: 'Soja' }
      ],
      trivia: {
        ja: '降水量が少なく「晴れの国」と呼ばれ、白桃やマスカットの産地です。',
        en: 'Nicknamed the "Land of Sunshine" and prized for white peaches and muscat grapes.'
      },
      isSmall: false,
      center: { x: 394, y: 668 },
      path: 'M 368 646 L 418 648 L 420 676 L 404 692 L 372 688 Z'
    },
    {
      code: '34',
      id: 'jp-34',
      region: 'chugoku',
      name: { ja: '広島県', en: 'Hiroshima' },
      capital: { ja: '広島市', en: 'Hiroshima' },
      decoys: [
        { ja: '福山市', en: 'Fukuyama' },
        { ja: '呉市', en: 'Kure' },
        { ja: '尾道市', en: 'Onomichi' }
      ],
      trivia: {
        ja: '厳島神社と原爆ドームの2つの世界遺産を有し、牡蠣とレモンの生産量日本一です。',
        en: 'Home to two UNESCO sites and Japan\'s top producer of oysters and lemons.'
      },
      isSmall: false,
      center: { x: 344, y: 682 },
      path: 'M 344 662 L 368 646 L 372 688 L 348 704 L 314 704 L 306 678 Z'
    },
    {
      code: '35',
      id: 'jp-35',
      region: 'chugoku',
      name: { ja: '山口県', en: 'Yamaguchi' },
      capital: { ja: '山口市', en: 'Yamaguchi' },
      decoys: [
        { ja: '下関市', en: 'Shimonoseki' },
        { ja: '宇部市', en: 'Ube' },
        { ja: '岩国市', en: 'Iwakuni' }
      ],
      trivia: {
        ja: '本州最西端に位置し、日本最大級のカルスト台地「秋吉台」があります。',
        en: 'Located at Honshu\'s western tip, featuring the vast Akiyoshidai karst plateau.'
      },
      isSmall: false,
      center: { x: 288, y: 696 },
      path: 'M 294 662 L 306 678 L 314 704 L 296 718 L 266 712 L 264 692 L 278 672 Z'
    },
    {
      code: '36',
      id: 'jp-36',
      region: 'shikoku',
      name: { ja: '徳島県', en: 'Tokushima' },
      capital: { ja: '徳島市', en: 'Tokushima' },
      decoys: [
        { ja: '鳴門市', en: 'Naruto' },
        { ja: '阿南市', en: 'Anan' },
        { ja: '吉野川市', en: 'Yoshinogawa' }
      ],
      trivia: {
        ja: '鳴門の渦潮や阿波おどりで知られ、すだちの生産量は全国の9割以上です。',
        en: 'Known for the Naruto whirlpools, Awa Odori dance, and over 90% of Japan\'s sudachi.'
      },
      isSmall: false,
      center: { x: 422, y: 736 },
      path: 'M 398 724 L 444 716 L 448 746 L 424 762 L 402 746 Z'
    },
    {
      code: '37',
      id: 'jp-37',
      region: 'shikoku',
      name: { ja: '香川県', en: 'Kagawa' },
      capital: { ja: '高松市', en: 'Takamatsu' },
      decoys: [
        { ja: '丸亀市', en: 'Marugame' },
        { ja: '坂出市', en: 'Sakaide' },
        { ja: '観音寺市', en: 'Kanonji' }
      ],
      trivia: {
        ja: '日本で最も面積が小さい都道府県で、讃岐うどんの本場として親しまれます。',
        en: 'Japan\'s smallest prefecture by area and the famous home of Sanuki udon.'
      },
      isSmall: true,
      center: { x: 406, y: 710 },
      path: 'M 380 708 L 414 696 L 440 704 L 444 716 L 398 724 L 380 722 Z'
    },
    {
      code: '38',
      id: 'jp-38',
      region: 'shikoku',
      name: { ja: '愛媛県', en: 'Ehime' },
      capital: { ja: '松山市', en: 'Matsuyama' },
      decoys: [
        { ja: '今治市', en: 'Imabari' },
        { ja: '新居浜市', en: 'Niihama' },
        { ja: '宇和島市', en: 'Uwajima' }
      ],
      trivia: {
        ja: '日本最古級の道後温泉や今治タオル、柑橘類の豊かな品種で有名です。',
        en: 'Home to ancient Dogo Onsen, Imabari towels, and dozens of citrus varieties.'
      },
      isSmall: false,
      center: { x: 356, y: 738 },
      path: 'M 342 720 L 380 708 L 380 722 L 398 724 L 372 746 L 348 766 L 328 756 L 330 738 Z'
    },
    {
      code: '39',
      id: 'jp-39',
      region: 'shikoku',
      name: { ja: '高知県', en: 'Kochi' },
      capital: { ja: '高知市', en: 'Kochi' },
      decoys: [
        { ja: '四万十市', en: 'Shimanto' },
        { ja: '南国市', en: 'Nankoku' },
        { ja: '室戸市', en: 'Muroto' }
      ],
      trivia: {
        ja: '森林率が約84%と全国1位で、「日本最後の清流」四万十川が流れます。',
        en: 'Japan\'s most forested prefecture (~84%) and home to the clear Shimanto River.'
      },
      isSmall: false,
      center: { x: 386, y: 766 },
      path: 'M 348 766 L 372 746 L 398 724 L 402 746 L 424 762 L 420 788 L 392 772 L 364 786 L 344 794 Z'
    },
    {
      code: '40',
      id: 'jp-40',
      region: 'kyushu',
      name: { ja: '福岡県', en: 'Fukuoka' },
      capital: { ja: '福岡市', en: 'Fukuoka' },
      decoys: [
        { ja: '北九州市', en: 'Kitakyushu' },
        { ja: '久留米市', en: 'Kurume' },
        { ja: '飯塚市', en: 'Iizuka' }
      ],
      trivia: {
        ja: '福岡市と北九州市の2つの政令指定都市を擁する九州の玄関口です。',
        en: 'Gateway to Kyushu with two ordinance-designated cities: Fukuoka and Kitakyushu.'
      },
      isSmall: false,
      center: { x: 244, y: 744 },
      path: 'M 224 734 L 258 720 L 274 732 L 268 756 L 244 768 L 222 762 Z'
    },
    {
      code: '41',
      id: 'jp-41',
      region: 'kyushu',
      name: { ja: '佐賀県', en: 'Saga' },
      capital: { ja: '佐賀市', en: 'Saga' },
      decoys: [
        { ja: '唐津市', en: 'Karatsu' },
        { ja: '鳥栖市', en: 'Tosu' },
        { ja: '伊万里市', en: 'Imari' }
      ],
      trivia: {
        ja: '有田焼・伊万里焼など陶磁器文化と吉野ヶ里遺跡で知られます。',
        en: 'Famed for Arita and Imari porcelain as well as the Yoshinogari historical site.'
      },
      isSmall: true,
      center: { x: 210, y: 758 },
      path: 'M 192 746 L 224 734 L 222 762 L 210 772 L 194 766 Z'
    },
    {
      code: '42',
      id: 'jp-42',
      region: 'kyushu',
      name: { ja: '長崎県', en: 'Nagasaki' },
      capital: { ja: '長崎市', en: 'Nagasaki' },
      decoys: [
        { ja: '佐世保市', en: 'Sasebo' },
        { ja: '諫早市', en: 'Isahaya' },
        { ja: '大村市', en: 'Omura' }
      ],
      trivia: {
        ja: '島の数が日本一多く、鎖国時代に唯一西洋へ開かれた出島がありました。',
        en: 'Has the most islands in Japan and housed Dejima, Japan\'s historic window to Europe.'
      },
      isSmall: false,
      center: { x: 186, y: 786 },
      path: 'M 176 756 L 192 746 L 194 766 L 210 772 L 204 804 L 182 812 L 166 792 Z'
    },
    {
      code: '43',
      id: 'jp-43',
      region: 'kyushu',
      name: { ja: '熊本県', en: 'Kumamoto' },
      capital: { ja: '熊本市', en: 'Kumamoto' },
      decoys: [
        { ja: '八代市', en: 'Yatsushiro' },
        { ja: '天草市', en: 'Amakusa' },
        { ja: '玉名市', en: 'Tamana' }
      ],
      trivia: {
        ja: '世界最大級のカルデラを持つ阿蘇山と、豊かな地下水脈に恵まれています。',
        en: 'Features Mt. Aso, one of the world\'s largest calderas, and abundant spring water.'
      },
      isSmall: false,
      center: { x: 242, y: 804 },
      path: 'M 222 762 L 244 768 L 264 780 L 258 824 L 234 838 L 214 824 L 216 786 Z'
    },
    {
      code: '44',
      id: 'jp-44',
      region: 'kyushu',
      name: { ja: '大分県', en: 'Oita' },
      capital: { ja: '大分市', en: 'Oita' },
      decoys: [
        { ja: '別府市', en: 'Beppu' },
        { ja: '中津市', en: 'Nakatsu' },
        { ja: '日田市', en: 'Hita' }
      ],
      trivia: {
        ja: '源泉数・湧出量ともに日本一の「おんせん県」で、別府・由布院が有名です。',
        en: 'Japan\'s #1 hot spring prefecture in both number of sources and volume.'
      },
      isSmall: false,
      center: { x: 284, y: 766 },
      path: 'M 274 732 L 302 746 L 304 776 L 284 794 L 264 780 L 268 756 Z'
    },
    {
      code: '45',
      id: 'jp-45',
      region: 'kyushu',
      name: { ja: '宮崎県', en: 'Miyazaki' },
      capital: { ja: '宮崎市', en: 'Miyazaki' },
      decoys: [
        { ja: '都城市', en: 'Miyakonojo' },
        { ja: '延岡市', en: 'Nobeoka' },
        { ja: '日向市', en: 'Hyuga' }
      ],
      trivia: {
        ja: '温暖な気候と日照時間の長さで知られ、完熟マンゴーやプロ野球キャンプ地として人気です。',
        en: 'Known for its warm sunny climate, ripe mangoes, and pro baseball spring camps.'
      },
      isSmall: false,
      center: { x: 274, y: 832 },
      path: 'M 264 780 L 284 794 L 296 812 L 288 856 L 266 878 L 252 856 L 258 824 Z'
    },
    {
      code: '46',
      id: 'jp-46',
      region: 'kyushu',
      name: { ja: '鹿児島県', en: 'Kagoshima' },
      capital: { ja: '鹿児島市', en: 'Kagoshima' },
      decoys: [
        { ja: '霧島市', en: 'Kirishima' },
        { ja: '鹿屋市', en: 'Kanoya' },
        { ja: '薩摩川内市', en: 'Satsumasendai' }
      ],
      trivia: {
        ja: '活火山の桜島や世界自然遺産の屋久島、種子島宇宙センターがあります。',
        en: 'Home to active volcano Sakurajima, Yakushima Island, and Tanegashima Space Center.'
      },
      isSmall: false,
      center: { x: 234, y: 874 },
      path: 'M 214 824 L 234 838 L 258 824 L 252 856 L 266 878 L 252 912 L 234 902 L 232 874 L 218 898 L 202 882 L 206 848 Z'
    },
    {
      code: '47',
      id: 'jp-47',
      region: 'kyushu',
      name: { ja: '沖縄県', en: 'Okinawa' },
      capital: { ja: '那覇市', en: 'Naha' },
      decoys: [
        { ja: '沖縄市', en: 'Okinawa City' },
        { ja: 'うるま市', en: 'Uruma' },
        { ja: '浦添市', en: 'Urasoe' }
      ],
      trivia: {
        ja: '日本唯一の亜熱帯海洋性気候で、美しいサンゴ礁と独自の琉球文化が息づきます。',
        en: 'Japan\'s only subtropical prefecture, celebrated for coral reefs and Ryukyu heritage.'
      },
      isSmall: true,
      center: { x: 162, y: 196 },
      path: 'M 186 144 L 200 152 L 194 176 L 176 202 L 154 226 L 138 242 L 128 232 L 140 206 L 160 184 L 174 162 Z M 92 252 L 106 250 L 104 262 L 90 264 Z M 74 264 L 84 262 L 82 272 L 72 272 Z'
    }
  ];

  const JAPAN_MAP = {
    id: 'japan',
    viewBox: '0 0 1000 1000',
    regions: JAPAN_REGIONS,
    insetDivider: 'M 42 308 L 222 308 L 274 256 L 274 44',
    insetLabel: {
      x: 56,
      y: 74,
      ja: '沖縄（枠内表示）',
      en: 'Okinawa (Inset)'
    },
    items: JAPAN_PREFECTURES
  };

  // World Map split into 5 playable sub-regions with simplified vector shapes, capitals, traps, and trivia
  const WORLD_REGIONS = {
    asia: {
      id: 'asia',
      viewBox: '0 0 1000 720',
      name: { ja: 'アジア', en: 'Asia' },
      items: [
        {
          code: 'JP',
          id: 'w-jp',
          region: 'asia',
          colorIndex: 0,
          name: { ja: '日本', en: 'Japan' },
          capital: { ja: '東京', en: 'Tokyo' },
          decoys: [
            { ja: '大阪', en: 'Osaka' },
            { ja: '京都', en: 'Kyoto' },
            { ja: '横浜', en: 'Yokohama' }
          ],
          trivia: {
            ja: '約1万4千以上の島々からなる東アジアの島国です。',
            en: 'An East Asian archipelago made up of over 14,000 islands.'
          },
          isSmall: true,
          center: { x: 856, y: 292 },
          path: 'M 868 214 L 892 232 L 882 256 L 876 296 L 846 332 L 822 350 L 812 336 L 836 306 L 854 274 L 858 238 Z'
        },
        {
          code: 'KR',
          id: 'w-kr',
          region: 'asia',
          colorIndex: 1,
          name: { ja: '韓国', en: 'South Korea' },
          capital: { ja: 'ソウル', en: 'Seoul' },
          decoys: [
            { ja: '釜山', en: 'Busan' },
            { ja: '仁川', en: 'Incheon' },
            { ja: '大邱', en: 'Daegu' }
          ],
          trivia: {
            ja: '朝鮮半島の南半分を占め、IT産業やポップカルチャーで世界的に知られます。',
            en: 'Occupies the southern Korean Peninsula, renowned for tech and pop culture.'
          },
          isSmall: true,
          center: { x: 774, y: 294 },
          path: 'M 758 264 L 784 262 L 792 296 L 778 326 L 758 318 L 754 288 Z'
        },
        {
          code: 'CN',
          id: 'w-cn',
          region: 'asia',
          colorIndex: 2,
          name: { ja: '中国', en: 'China' },
          capital: { ja: '北京', en: 'Beijing' },
          decoys: [
            { ja: '上海', en: 'Shanghai' },
            { ja: '広州', en: 'Guangzhou' },
            { ja: '深圳', en: 'Shenzhen' }
          ],
          trivia: {
            ja: '万里の長城や長江を擁し、アジア最大の国土面積を持ちます。',
            en: 'Home to the Great Wall and Yangtze River, the largest country in East Asia.'
          },
          isSmall: false,
          center: { x: 642, y: 294 },
          path: 'M 498 228 L 566 206 L 634 226 L 710 218 L 764 166 L 794 202 L 758 264 L 748 330 L 710 388 L 642 406 L 578 386 L 518 358 L 474 306 Z'
        },
        {
          code: 'MN',
          id: 'w-mn',
          region: 'asia',
          colorIndex: 3,
          name: { ja: 'モンゴル', en: 'Mongolia' },
          capital: { ja: 'ウランバートル', en: 'Ulaanbaatar' },
          decoys: [
            { ja: 'ダルハン', en: 'Darkhan' },
            { ja: 'エルデネト', en: 'Erdenet' },
            { ja: 'ホブド', en: 'Khovd' }
          ],
          trivia: {
            ja: '世界で最も人口密度が低い独立国の一つで、広大な草原とゴビ砂漠が広がります。',
            en: 'One of the world\'s least densely populated countries, famed for vast steppes.'
          },
          isSmall: false,
          center: { x: 632, y: 174 },
          path: 'M 546 154 L 632 134 L 722 152 L 710 218 L 634 226 L 566 206 Z'
        },
        {
          code: 'KZ',
          id: 'w-kz',
          region: 'asia',
          colorIndex: 4,
          name: { ja: 'カザフスタン', en: 'Kazakhstan' },
          capital: { ja: 'アスタナ', en: 'Astana' },
          decoys: [
            { ja: 'アルマトイ', en: 'Almaty' },
            { ja: 'シムケント', en: 'Shymkent' },
            { ja: 'カラガンダ', en: 'Karaganda' }
          ],
          trivia: {
            ja: '世界最大の内陸国で、バイコヌール宇宙基地があります。',
            en: 'The world\'s largest landlocked country and site of the Baikonur Cosmodrome.'
          },
          isSmall: false,
          center: { x: 408, y: 176 },
          path: 'M 282 152 L 386 116 L 510 132 L 546 154 L 498 228 L 414 238 L 326 226 L 274 196 Z'
        },
        {
          code: 'IN',
          id: 'w-in',
          region: 'asia',
          colorIndex: 5,
          name: { ja: 'インド', en: 'India' },
          capital: { ja: 'ニューデリー', en: 'New Delhi' },
          decoys: [
            { ja: 'ムンバイ', en: 'Mumbai' },
            { ja: 'ベンガルール', en: 'Bengaluru' },
            { ja: 'コルカタ', en: 'Kolkata' }
          ],
          trivia: {
            ja: '世界最大の人口を擁し、ヒマラヤ山脈からインド洋まで多様な風土を持ちます。',
            en: 'The world\'s most populous nation, spanning from the Himalayas to the Indian Ocean.'
          },
          isSmall: false,
          center: { x: 468, y: 414 },
          path: 'M 432 308 L 474 306 L 518 358 L 544 388 L 516 446 L 478 526 L 456 528 L 424 448 L 398 386 Z'
        },
        {
          code: 'TH',
          id: 'w-th',
          region: 'asia',
          colorIndex: 6,
          name: { ja: 'タイ', en: 'Thailand' },
          capital: { ja: 'バンコク', en: 'Bangkok' },
          decoys: [
            { ja: 'チェンマイ', en: 'Chiang Mai' },
            { ja: 'プーケット', en: 'Phuket' },
            { ja: 'パタヤ', en: 'Pattaya' }
          ],
          trivia: {
            ja: '東南アジアで唯一、欧米の植民地にならなかった歴史を持ちます。',
            en: 'The only Southeast Asian nation never colonized by a European power.'
          },
          isSmall: false,
          center: { x: 618, y: 462 },
          path: 'M 594 406 L 636 414 L 648 456 L 626 488 L 624 536 L 604 532 L 598 476 L 586 438 Z'
        },
        {
          code: 'VN',
          id: 'w-vn',
          region: 'asia',
          colorIndex: 7,
          name: { ja: 'ベトナム', en: 'Vietnam' },
          capital: { ja: 'ハノイ', en: 'Hanoi' },
          decoys: [
            { ja: 'ホーチミン市', en: 'Ho Chi Minh City' },
            { ja: 'ダナン', en: 'Da Nang' },
            { ja: 'フエ', en: 'Hue' }
          ],
          trivia: {
            ja: '南北に細長いS字型の国土を持ち、世界遺産ハロン湾が有名です。',
            en: 'An S-shaped coastal nation famed for UNESCO-listed Ha Long Bay.'
          },
          isSmall: true,
          center: { x: 670, y: 462 },
          path: 'M 642 406 L 678 408 L 686 446 L 692 492 L 664 522 L 648 504 L 666 468 L 656 436 Z'
        },
        {
          code: 'PH',
          id: 'w-ph',
          region: 'asia',
          colorIndex: 0,
          name: { ja: 'フィリピン', en: 'Philippines' },
          capital: { ja: 'マニラ', en: 'Manila' },
          decoys: [
            { ja: 'セブ', en: 'Cebu' },
            { ja: 'ダバオ', en: 'Davao' },
            { ja: 'ケソン', en: 'Quezon City' }
          ],
          trivia: {
            ja: '7,600以上の島々からなる東南アジアの群島国家です。',
            en: 'An archipelagic nation in Southeast Asia comprising over 7,600 islands.'
          },
          isSmall: true,
          center: { x: 778, y: 472 },
          path: 'M 758 418 L 784 422 L 790 462 L 766 472 Z M 768 482 L 802 492 L 796 526 L 766 516 Z'
        },
        {
          code: 'ID',
          id: 'w-id',
          region: 'asia',
          colorIndex: 3,
          name: { ja: 'インドネシア', en: 'Indonesia' },
          capital: { ja: 'ジャカルタ', en: 'Jakarta' },
          decoys: [
            { ja: 'スラバヤ', en: 'Surabaya' },
            { ja: 'バンドン', en: 'Bandung' },
            { ja: 'デンパサール', en: 'Denpasar' }
          ],
          trivia: {
            ja: '赤道直下に約1万7千の島々が連なる世界最大の島嶼国です。',
            en: 'The world\'s largest island country, stretching across roughly 17,000 islands.'
          },
          isSmall: false,
          center: { x: 710, y: 616 },
          path: 'M 576 566 L 634 612 L 620 634 L 560 584 Z M 638 624 L 748 640 L 744 662 L 632 644 Z M 678 552 L 744 556 L 736 608 L 672 600 Z M 790 584 L 876 592 L 870 634 L 788 624 Z'
        },
        {
          code: 'SA',
          id: 'w-sa',
          region: 'asia',
          colorIndex: 1,
          name: { ja: 'サウジアラビア', en: 'Saudi Arabia' },
          capital: { ja: 'リヤド', en: 'Riyadh' },
          decoys: [
            { ja: 'ジェッダ', en: 'Jeddah' },
            { ja: 'メッカ', en: 'Mecca' },
            { ja: 'ダンマーム', en: 'Dammam' }
          ],
          trivia: {
            ja: 'アラビア半島の大部分を占める、世界有数の産油国です。',
            en: 'Covers most of the Arabian Peninsula and is one of the world\'s top oil producers.'
          },
          isSmall: false,
          center: { x: 204, y: 386 },
          path: 'M 134 316 L 216 308 L 274 358 L 288 416 L 232 456 L 172 446 L 128 378 Z'
        },
        {
          code: 'TR',
          id: 'w-tr',
          region: 'asia',
          colorIndex: 6,
          name: { ja: 'トルコ', en: 'Turkey' },
          capital: { ja: 'アンカラ', en: 'Ankara' },
          decoys: [
            { ja: 'イスタンブール', en: 'Istanbul' },
            { ja: 'イズミル', en: 'Izmir' },
            { ja: 'アンタルヤ', en: 'Antalya' }
          ],
          trivia: {
            ja: 'アジアとヨーロッパの2大陸にまたがる文明の十字路です。',
            en: 'Straddles both Asia and Europe, bridging two continents at the Bosporus.'
          },
          isSmall: false,
          center: { x: 162, y: 248 },
          path: 'M 86 224 L 222 216 L 242 252 L 214 276 L 104 278 L 80 256 Z'
        }
      ]
    },
    europe: {
      id: 'europe',
      viewBox: '0 0 1000 720',
      name: { ja: 'ヨーロッパ', en: 'Europe' },
      items: [
        {
          code: 'GB',
          id: 'w-gb',
          region: 'europe',
          colorIndex: 0,
          name: { ja: 'イギリス', en: 'United Kingdom' },
          capital: { ja: 'ロンドン', en: 'London' },
          decoys: [
            { ja: 'マンチェスター', en: 'Manchester' },
            { ja: 'エディンバラ', en: 'Edinburgh' },
            { ja: 'バーミンガム', en: 'Birmingham' }
          ],
          trivia: {
            ja: 'グリニッジ天文台を通る本初子午線（経度0度）の基準地があります。',
            en: 'Home to the Prime Meridian (0° longitude) at Greenwich Observatory.'
          },
          isSmall: false,
          center: { x: 256, y: 342 },
          path: 'M 244 244 L 280 264 L 288 334 L 306 382 L 258 416 L 218 410 L 234 352 L 224 294 Z'
        },
        {
          code: 'FR',
          id: 'w-fr',
          region: 'europe',
          colorIndex: 1,
          name: { ja: 'フランス', en: 'France' },
          capital: { ja: 'パリ', en: 'Paris' },
          decoys: [
            { ja: 'マルセイユ', en: 'Marseille' },
            { ja: 'リヨン', en: 'Lyon' },
            { ja: 'ニース', en: 'Nice' }
          ],
          trivia: {
            ja: '本土の形から「六角形（レグザゴーヌ）」と呼ばれ、世界最多の観光客を迎えます。',
            en: 'Nicknamed "L\'Hexagone" for its shape and the world\'s most visited country.'
          },
          isSmall: false,
          center: { x: 326, y: 486 },
          path: 'M 272 426 L 352 424 L 392 466 L 380 538 L 320 554 L 266 534 L 250 472 Z'
        },
        {
          code: 'ES',
          id: 'w-es',
          region: 'europe',
          colorIndex: 2,
          name: { ja: 'スペイン', en: 'Spain' },
          capital: { ja: 'マドリード', en: 'Madrid' },
          decoys: [
            { ja: 'バルセロナ', en: 'Barcelona' },
            { ja: 'セビリア', en: 'Seville' },
            { ja: 'バレンシア', en: 'Valencia' }
          ],
          trivia: {
            ja: 'イベリア半島の大部分を占め、サグラダ・ファミリアなど多数の世界遺産があります。',
            en: 'Covers most of the Iberian Peninsula, famed for Sagrada Familia and Alhambra.'
          },
          isSmall: false,
          center: { x: 234, y: 604 },
          path: 'M 164 552 L 266 534 L 320 554 L 302 624 L 236 664 L 182 652 L 186 588 Z'
        },
        {
          code: 'PT',
          id: 'w-pt',
          region: 'europe',
          colorIndex: 3,
          name: { ja: 'ポルトガル', en: 'Portugal' },
          capital: { ja: 'リスボン', en: 'Lisbon' },
          decoys: [
            { ja: 'ポルト', en: 'Porto' },
            { ja: 'コインブラ', en: 'Coimbra' },
            { ja: 'ファロ', en: 'Faro' }
          ],
          trivia: {
            ja: 'ユーラシア大陸最西端のロカ岬があり、大航海時代の先駆けとなった国です。',
            en: 'Home to Cabo da Roca, mainland Europe\'s westernmost point.'
          },
          isSmall: true,
          center: { x: 162, y: 602 },
          path: 'M 148 556 L 164 552 L 186 588 L 182 652 L 152 650 L 144 600 Z'
        },
        {
          code: 'DE',
          id: 'w-de',
          region: 'europe',
          colorIndex: 4,
          name: { ja: 'ドイツ', en: 'Germany' },
          capital: { ja: 'ベルリン', en: 'Berlin' },
          decoys: [
            { ja: 'ミュンヘン', en: 'Munich' },
            { ja: 'フランクフルト', en: 'Frankfurt' },
            { ja: 'ハンブルク', en: 'Hamburg' }
          ],
          trivia: {
            ja: '9か国と国境を接する欧州経済の中心地で、1,500以上のビール醸造所があります。',
            en: 'Borders nine countries and is Europe\'s largest economy.'
          },
          isSmall: false,
          center: { x: 440, y: 416 },
          path: 'M 398 340 L 478 344 L 496 420 L 474 484 L 392 466 L 382 406 Z'
        },
        {
          code: 'IT',
          id: 'w-it',
          region: 'europe',
          colorIndex: 5,
          name: { ja: 'イタリア', en: 'Italy' },
          capital: { ja: 'ローマ', en: 'Rome' },
          decoys: [
            { ja: 'ミラノ', en: 'Milan' },
            { ja: 'ヴェネツィア', en: 'Venice' },
            { ja: 'フィレンツェ', en: 'Florence' }
          ],
          trivia: {
            ja: '長靴形の半島が特徴で、世界遺産の登録数が世界最多クラスです。',
            en: 'Famous for its boot-shaped peninsula and having the most UNESCO World Heritage sites.'
          },
          isSmall: false,
          center: { x: 468, y: 576 },
          path: 'M 392 514 L 464 510 L 484 552 L 534 614 L 516 658 L 490 656 L 484 616 L 444 580 L 404 548 Z'
        },
        {
          code: 'PL',
          id: 'w-pl',
          region: 'europe',
          colorIndex: 6,
          name: { ja: 'ポーランド', en: 'Poland' },
          capital: { ja: 'ワルシャワ', en: 'Warsaw' },
          decoys: [
            { ja: 'クラクフ', en: 'Krakow' },
            { ja: 'グダニスク', en: 'Gdansk' },
            { ja: 'ヴロツワフ', en: 'Wroclaw' }
          ],
          trivia: {
            ja: '作曲家ショパンや科学者キュリー夫人の故郷として知られます。',
            en: 'Birthplace of composer Frederic Chopin and scientist Marie Curie.'
          },
          isSmall: false,
          center: { x: 556, y: 400 },
          path: 'M 478 344 L 598 338 L 622 414 L 588 458 L 496 446 L 496 420 Z'
        },
        {
          code: 'UA',
          id: 'w-ua',
          region: 'europe',
          colorIndex: 7,
          name: { ja: 'ウクライナ', en: 'Ukraine' },
          capital: { ja: 'キーウ', en: 'Kyiv' },
          decoys: [
            { ja: 'ハルキウ', en: 'Kharkiv' },
            { ja: 'オデーサ', en: 'Odesa' },
            { ja: 'リヴィウ', en: 'Lviv' }
          ],
          trivia: {
            ja: '肥沃な黒土地帯が広がり、「欧州の穀倉」と呼ばれる農業大国です。',
            en: 'Known as the "Breadbasket of Europe" for its fertile black-soil plains.'
          },
          isSmall: false,
          center: { x: 724, y: 454 },
          path: 'M 622 414 L 748 394 L 844 434 L 820 508 L 722 522 L 628 494 L 588 458 Z'
        },
        {
          code: 'GR',
          id: 'w-gr',
          region: 'europe',
          colorIndex: 0,
          name: { ja: 'ギリシャ', en: 'Greece' },
          capital: { ja: 'アテネ', en: 'Athens' },
          decoys: [
            { ja: 'テッサロニキ', en: 'Thessaloniki' },
            { ja: 'パトラ', en: 'Patras' },
            { ja: 'イラクリオン', en: 'Heraklion' }
          ],
          trivia: {
            ja: '古代オリンピックと民主政の発祥地で、エーゲ海に数千の島々が浮かびます。',
            en: 'Birthplace of the Olympic Games and democracy, with thousands of Aegean islands.'
          },
          isSmall: true,
          center: { x: 618, y: 636 },
          path: 'M 580 594 L 642 590 L 652 630 L 624 676 L 596 664 L 586 632 Z'
        },
        {
          code: 'NO',
          id: 'w-no',
          region: 'europe',
          colorIndex: 1,
          name: { ja: 'ノルウェー', en: 'Norway' },
          capital: { ja: 'オスロ', en: 'Oslo' },
          decoys: [
            { ja: 'ベルゲン', en: 'Bergen' },
            { ja: 'トロンハイム', en: 'Trondheim' },
            { ja: 'トロムソ', en: 'Tromso' }
          ],
          trivia: {
            ja: '氷河が削った壮大なフィヨルド地形と白夜・オーロラで有名です。',
            en: 'Celebrated for dramatic glacial fjords, the midnight sun, and northern lights.'
          },
          isSmall: false,
          center: { x: 454, y: 174 },
          path: 'M 404 260 L 424 192 L 486 98 L 574 52 L 588 78 L 516 144 L 478 214 L 460 274 L 418 282 Z'
        },
        {
          code: 'SE',
          id: 'w-se',
          region: 'europe',
          colorIndex: 2,
          name: { ja: 'スウェーデン', en: 'Sweden' },
          capital: { ja: 'ストックホルム', en: 'Stockholm' },
          decoys: [
            { ja: 'ヨーテボリ', en: 'Gothenburg' },
            { ja: 'マルメ', en: 'Malmo' },
            { ja: 'ウプサラ', en: 'Uppsala' }
          ],
          trivia: {
            ja: 'ノーベル賞の創設者アルフレッド・ノーベルの祖国であり、授賞式が開かれます。',
            en: 'Homeland of Alfred Nobel and host of the annual Nobel Prize ceremonies.'
          },
          isSmall: false,
          center: { x: 522, y: 214 },
          path: 'M 516 144 L 566 106 L 574 186 L 542 296 L 494 314 L 478 264 L 478 214 Z'
        },
        {
          code: 'FI',
          id: 'w-fi',
          region: 'europe',
          colorIndex: 3,
          name: { ja: 'フィンランド', en: 'Finland' },
          capital: { ja: 'ヘルシンキ', en: 'Helsinki' },
          decoys: [
            { ja: 'タンペレ', en: 'Tampere' },
            { ja: 'トゥルク', en: 'Turku' },
            { ja: 'ロヴァニエミ', en: 'Rovaniemi' }
          ],
          trivia: {
            ja: '約18万以上の湖がある「森と湖の国」で、サウナ文化の本場です。',
            en: 'Known as the Land of a Thousand Lakes (over 180,000) and the home of sauna.'
          },
          isSmall: false,
          center: { x: 618, y: 194 },
          path: 'M 574 88 L 634 86 L 664 176 L 656 266 L 588 274 L 574 186 Z'
        }
      ]
    },
    americas: {
      id: 'americas',
      viewBox: '0 0 1000 720',
      name: { ja: '北米・中南米', en: 'Americas' },
      items: [
        {
          code: 'CA',
          id: 'w-ca',
          region: 'americas',
          colorIndex: 0,
          name: { ja: 'カナダ', en: 'Canada' },
          capital: { ja: 'オタワ', en: 'Ottawa' },
          decoys: [
            { ja: 'トロント', en: 'Toronto' },
            { ja: 'バンクーバー', en: 'Vancouver' },
            { ja: 'モントリオール', en: 'Montreal' }
          ],
          trivia: {
            ja: '世界で2番目に広い国土を持ち、海岸線の長さは世界最長です。',
            en: 'The world\'s second-largest country with the longest coastline on Earth.'
          },
          isSmall: false,
          center: { x: 356, y: 120 },
          path: 'M 192 78 L 328 42 L 496 62 L 548 134 L 486 186 L 214 184 L 178 134 Z'
        },
        {
          code: 'US',
          id: 'w-us',
          region: 'americas',
          colorIndex: 1,
          name: { ja: 'アメリカ合衆国', en: 'United States' },
          capital: { ja: 'ワシントンD.C.', en: 'Washington, D.C.' },
          decoys: [
            { ja: 'ニューヨーク', en: 'New York' },
            { ja: 'ロサンゼルス', en: 'Los Angeles' },
            { ja: 'シカゴ', en: 'Chicago' }
          ],
          trivia: {
            ja: '50の州とコロンビア特別区からなり、グランドキャニオンなど壮大な自然を有します。',
            en: 'Comprises 50 states and Washington, D.C., spanning six time zones.'
          },
          isSmall: false,
          center: { x: 354, y: 234 },
          path: 'M 214 184 L 486 186 L 516 218 L 466 286 L 386 282 L 328 292 L 222 276 L 198 226 Z'
        },
        {
          code: 'MX',
          id: 'w-mx',
          region: 'americas',
          colorIndex: 2,
          name: { ja: 'メキシコ', en: 'Mexico' },
          capital: { ja: 'メキシコシティ', en: 'Mexico City' },
          decoys: [
            { ja: 'グアダラハラ', en: 'Guadalajara' },
            { ja: 'モンテレイ', en: 'Monterrey' },
            { ja: 'カンクン', en: 'Cancun' }
          ],
          trivia: {
            ja: 'マヤ・アステカ文明の遺跡が残り、スペイン語圏最大の人口を持つ国です。',
            en: 'Home to Maya and Aztec heritage and the largest Spanish-speaking population.'
          },
          isSmall: false,
          center: { x: 332, y: 334 },
          path: 'M 248 280 L 352 288 L 388 336 L 424 358 L 406 382 L 336 376 L 284 334 Z'
        },
        {
          code: 'CU',
          id: 'w-cu',
          region: 'americas',
          colorIndex: 3,
          name: { ja: 'キューバ', en: 'Cuba' },
          capital: { ja: 'ハバナ', en: 'Havana' },
          decoys: [
            { ja: 'サンティアゴ・デ・クーバ', en: 'Santiago de Cuba' },
            { ja: 'カマグエイ', en: 'Camaguey' },
            { ja: 'トリニダード', en: 'Trinidad' }
          ],
          trivia: {
            ja: 'カリブ海最大の島国で、クラシックカーが走るハバナ旧市街が世界遺産です。',
            en: 'The Caribbean\'s largest island nation, famed for historic Old Havana.'
          },
          isSmall: true,
          center: { x: 468, y: 332 },
          path: 'M 430 326 L 484 322 L 508 338 L 486 346 L 436 340 Z'
        },
        {
          code: 'CO',
          id: 'w-co',
          region: 'americas',
          colorIndex: 4,
          name: { ja: 'コロンビア', en: 'Colombia' },
          capital: { ja: 'ボゴタ', en: 'Bogota' },
          decoys: [
            { ja: 'メデジン', en: 'Medellin' },
            { ja: 'カリ', en: 'Cali' },
            { ja: 'カルタヘナ', en: 'Cartagena' }
          ],
          trivia: {
            ja: '南米で唯一、太平洋とカリブ海の両方に面し、コーヒーやエメラルドが名産です。',
            en: 'The only South American country bordering both the Pacific and Caribbean Sea.'
          },
          isSmall: false,
          center: { x: 528, y: 422 },
          path: 'M 496 386 L 552 384 L 566 436 L 534 460 L 494 446 Z'
        },
        {
          code: 'VE',
          id: 'w-ve',
          region: 'americas',
          colorIndex: 5,
          name: { ja: 'ベネズエラ', en: 'Venezuela' },
          capital: { ja: 'カラカス', en: 'Caracas' },
          decoys: [
            { ja: 'マラカイボ', en: 'Maracaibo' },
            { ja: 'バレンシア', en: 'Valencia' },
            { ja: 'バルキシメト', en: 'Barquisimeto' }
          ],
          trivia: {
            ja: '世界一の落差（979m）を誇る「エンジェルフォール」があります。',
            en: 'Home to Angel Falls, the world\'s highest uninterrupted waterfall at 979 m.'
          },
          isSmall: false,
          center: { x: 588, y: 404 },
          path: 'M 552 384 L 622 378 L 634 416 L 592 438 L 566 436 Z'
        },
        {
          code: 'PE',
          id: 'w-pe',
          region: 'americas',
          colorIndex: 6,
          name: { ja: 'ペルー', en: 'Peru' },
          capital: { ja: 'リマ', en: 'Lima' },
          decoys: [
            { ja: 'クスコ', en: 'Cusco' },
            { ja: 'アレキパ', en: 'Arequipa' },
            { ja: 'トルヒーヨ', en: 'Trujillo' }
          ],
          trivia: {
            ja: 'インカ帝国の空中都市マチュ・ピチュやナスカの地上絵で知られます。',
            en: 'Famed for the Incan citadel of Machu Picchu and the mysterious Nazca Lines.'
          },
          isSmall: false,
          center: { x: 530, y: 504 },
          path: 'M 494 446 L 534 460 L 568 486 L 562 552 L 516 544 L 488 494 Z'
        },
        {
          code: 'BR',
          id: 'w-br',
          region: 'americas',
          colorIndex: 7,
          name: { ja: 'ブラジル', en: 'Brazil' },
          capital: { ja: 'ブラジリア', en: 'Brasilia' },
          decoys: [
            { ja: 'リオデジャネイロ', en: 'Rio de Janeiro' },
            { ja: 'サンパウロ', en: 'Sao Paulo' },
            { ja: 'サルバドール', en: 'Salvador' }
          ],
          trivia: {
            ja: '南米最大の国土を持ち、広大なアマゾン熱帯雨林が広がっています。',
            en: 'South America\'s largest country, containing most of the Amazon rainforest.'
          },
          isSmall: false,
          center: { x: 668, y: 506 },
          path: 'M 566 436 L 634 416 L 732 436 L 792 486 L 748 566 L 672 606 L 624 576 L 568 486 Z'
        },
        {
          code: 'AR',
          id: 'w-ar',
          region: 'americas',
          colorIndex: 0,
          name: { ja: 'アルゼンチン', en: 'Argentina' },
          capital: { ja: 'ブエノスアイレス', en: 'Buenos Aires' },
          decoys: [
            { ja: 'コルドバ', en: 'Cordoba' },
            { ja: 'ロサリオ', en: 'Rosario' },
            { ja: 'メンドーサ', en: 'Mendoza' }
          ],
          trivia: {
            ja: 'タンゴの発祥地で、南米最高峰アコンカグアやイグアスの滝を擁します。',
            en: 'Birthplace of tango and home to Mt. Aconcagua and Iguazu Falls.'
          },
          isSmall: false,
          center: { x: 616, y: 634 },
          path: 'M 594 568 L 654 584 L 668 622 L 622 698 L 592 694 L 584 620 Z'
        },
        {
          code: 'CL',
          id: 'w-cl',
          region: 'americas',
          colorIndex: 2,
          name: { ja: 'チリ', en: 'Chile' },
          capital: { ja: 'サンティアゴ', en: 'Santiago' },
          decoys: [
            { ja: 'バルパライソ', en: 'Valparaiso' },
            { ja: 'コンセプシオン', en: 'Concepcion' },
            { ja: 'アントファガスタ', en: 'Antofagasta' }
          ],
          trivia: {
            ja: '南北約4,300kmの非常に細長い国土を持ち、イースター島も領有しています。',
            en: 'Stretches ~4,300 km north to south and includes Easter Island (Rapa Nui).'
          },
          isSmall: true,
          center: { x: 568, y: 626 },
          path: 'M 562 552 L 594 568 L 584 620 L 592 694 L 568 702 L 552 630 L 548 564 Z'
        }
      ]
    },
    africa: {
      id: 'africa',
      viewBox: '0 0 1000 720',
      name: { ja: 'アフリカ', en: 'Africa' },
      items: [
        {
          code: 'MA',
          id: 'w-ma',
          region: 'africa',
          colorIndex: 0,
          name: { ja: 'モロッコ', en: 'Morocco' },
          capital: { ja: 'ラバト', en: 'Rabat' },
          decoys: [
            { ja: 'カサブランカ', en: 'Casablanca' },
            { ja: 'マラケシュ', en: 'Marrakesh' },
            { ja: 'フェズ', en: 'Fez' }
          ],
          trivia: {
            ja: 'ジブラルタル海峡を挟んで欧州と向かい合い、青い街シャウエンが人気です。',
            en: 'Faces Europe across the Strait of Gibraltar, famous for blue-washed Chefchaouen.'
          },
          isSmall: false,
          center: { x: 282, y: 124 },
          path: 'M 244 106 L 322 86 L 332 134 L 284 176 L 236 164 Z'
        },
        {
          code: 'DZ',
          id: 'w-dz',
          region: 'africa',
          colorIndex: 1,
          name: { ja: 'アルジェリア', en: 'Algeria' },
          capital: { ja: 'アルジェ', en: 'Algiers' },
          decoys: [
            { ja: 'オラン', en: 'Oran' },
            { ja: 'コンスタンティーヌ', en: 'Constantine' },
            { ja: 'アンナバ', en: 'Annaba' }
          ],
          trivia: {
            ja: 'アフリカ大陸で最大の面積を持ち、国土の約8割がサハラ砂漠です。',
            en: 'Africa\'s largest country by area, with about 80% covered by the Sahara.'
          },
          isSmall: false,
          center: { x: 382, y: 146 },
          path: 'M 322 86 L 434 78 L 456 154 L 414 218 L 326 206 L 284 176 L 332 134 Z'
        },
        {
          code: 'EG',
          id: 'w-eg',
          region: 'africa',
          colorIndex: 2,
          name: { ja: 'エジプト', en: 'Egypt' },
          capital: { ja: 'カイロ', en: 'Cairo' },
          decoys: [
            { ja: 'アレクサンドリア', en: 'Alexandria' },
            { ja: 'ギザ', en: 'Giza' },
            { ja: 'ルクソール', en: 'Luxor' }
          ],
          trivia: {
            ja: 'ナイル川の恵みで古代文明が栄え、ギザのピラミッドとスエズ運河を擁します。',
            en: 'Cradle of ancient civilization along the Nile, home to the Pyramids and Suez Canal.'
          },
          isSmall: false,
          center: { x: 598, y: 156 },
          path: 'M 544 104 L 642 106 L 664 198 L 552 204 Z'
        },
        {
          code: 'NG',
          id: 'w-ng',
          region: 'africa',
          colorIndex: 3,
          name: { ja: 'ナイジェリア', en: 'Nigeria' },
          capital: { ja: 'アブジャ', en: 'Abuja' },
          decoys: [
            { ja: 'ラゴス', en: 'Lagos' },
            { ja: 'カノ', en: 'Kano' },
            { ja: 'イバダン', en: 'Ibadan' }
          ],
          trivia: {
            ja: 'アフリカ最大の人口（2億人超）を擁し、映画産業「ノリウッド」が盛んです。',
            en: 'Africa\'s most populous nation (over 200M) and home to the Nollywood film industry.'
          },
          isSmall: false,
          center: { x: 422, y: 316 },
          path: 'M 374 282 L 466 276 L 474 342 L 424 358 L 372 340 Z'
        },
        {
          code: 'ET',
          id: 'w-et',
          region: 'africa',
          colorIndex: 4,
          name: { ja: 'エチオピア', en: 'Ethiopia' },
          capital: { ja: 'アディスアベバ', en: 'Addis Ababa' },
          decoys: [
            { ja: 'ディレ・ダワ', en: 'Dire Dawa' },
            { ja: 'ゴンダール', en: 'Gondar' },
            { ja: 'メケレ', en: 'Mekelle' }
          ],
          trivia: {
            ja: 'アラビカ種コーヒーの原産地とされ、独自の暦と文字を今に伝えます。',
            en: 'Widely considered the birthplace of Arabica coffee, with its own calendar.'
          },
          isSmall: false,
          center: { x: 678, y: 326 },
          path: 'M 624 278 L 716 286 L 746 336 L 694 374 L 626 358 Z'
        },
        {
          code: 'CD',
          id: 'w-cd',
          region: 'africa',
          colorIndex: 5,
          name: { ja: 'コンゴ民主共和国', en: 'DR Congo' },
          capital: { ja: 'キンシャサ', en: 'Kinshasa' },
          decoys: [
            { ja: 'ルブンバシ', en: 'Lubumbashi' },
            { ja: 'ゴマ', en: 'Goma' },
            { ja: 'キサンガニ', en: 'Kisangani' }
          ],
          trivia: {
            ja: 'コンゴ川流域に広大な熱帯雨林が広がり、希少動物オカピの生息地です。',
            en: 'Spans the vast Congo Basin rainforest and is the native home of the okapi.'
          },
          isSmall: false,
          center: { x: 544, y: 418 },
          path: 'M 474 360 L 604 358 L 614 468 L 538 486 L 484 446 Z'
        },
        {
          code: 'KE',
          id: 'w-ke',
          region: 'africa',
          colorIndex: 6,
          name: { ja: 'ケニア', en: 'Kenya' },
          capital: { ja: 'ナイロビ', en: 'Nairobi' },
          decoys: [
            { ja: 'モンバサ', en: 'Mombasa' },
            { ja: 'キスム', en: 'Kisumu' },
            { ja: 'ナクル', en: 'Nakuru' }
          ],
          trivia: {
            ja: 'マサイマラ国立保護区のサファリや、世界の長距離ランナー輩出国として有名です。',
            en: 'Renowned for Maasai Mara safaris and world-champion distance runners.'
          },
          isSmall: false,
          center: { x: 668, y: 408 },
          path: 'M 626 358 L 704 372 L 712 436 L 656 450 L 622 414 Z'
        },
        {
          code: 'TZ',
          id: 'w-tz',
          region: 'africa',
          colorIndex: 7,
          name: { ja: 'タンザニア', en: 'Tanzania' },
          capital: { ja: 'ドドマ', en: 'Dodoma' },
          decoys: [
            { ja: 'ダルエスサラーム', en: 'Dar es Salaam' },
            { ja: 'アルーシャ', en: 'Arusha' },
            { ja: 'ムワンザ', en: 'Mwanza' }
          ],
          trivia: {
            ja: 'アフリカ最高峰のキリマンジャロ山（5,895m）とセレンゲティ国立公園があります。',
            en: 'Home to Mt. Kilimanjaro (5,895 m), Africa\'s tallest peak, and the Serengeti.'
          },
          isSmall: false,
          center: { x: 646, y: 486 },
          path: 'M 614 440 L 686 446 L 696 522 L 622 536 L 602 486 Z'
        },
        {
          code: 'ZA',
          id: 'w-za',
          region: 'africa',
          colorIndex: 0,
          name: { ja: '南アフリカ', en: 'South Africa' },
          capital: { ja: 'プレトリア', en: 'Pretoria' },
          decoys: [
            { ja: 'ヨハネスブルグ', en: 'Johannesburg' },
            { ja: 'ケープタウン', en: 'Cape Town' },
            { ja: 'ダーバン', en: 'Durban' }
          ],
          trivia: {
            ja: '行政首都プレトリア・立法首都ケープタウン・司法首都ブルームフォンテーンの3首都を持ちます。',
            en: 'Unique for having three capitals: Pretoria, Cape Town, and Bloemfontein.'
          },
          isSmall: false,
          center: { x: 546, y: 636 },
          path: 'M 476 588 L 614 580 L 626 636 L 566 686 L 494 676 L 468 634 Z'
        },
        {
          code: 'MG',
          id: 'w-mg',
          region: 'africa',
          colorIndex: 2,
          name: { ja: 'マダガスカル', en: 'Madagascar' },
          capital: { ja: 'アンタナナリボ', en: 'Antananarivo' },
          decoys: [
            { ja: 'トアマシナ', en: 'Toamasina' },
            { ja: 'アンツィラベ', en: 'Antsirabe' },
            { ja: 'マハジャンガ', en: 'Mahajanga' }
          ],
          trivia: {
            ja: 'バオバブ並木やキツネザルなど、固有種が非常に多い世界第4位の島です。',
            en: 'The world\'s fourth-largest island, famed for baobabs and endemic lemurs.'
          },
          isSmall: false,
          center: { x: 752, y: 572 },
          path: 'M 756 502 L 784 514 L 774 606 L 736 640 L 718 614 L 732 544 Z'
        }
      ]
    },
    oceania: {
      id: 'oceania',
      viewBox: '0 0 1000 720',
      name: { ja: 'オセアニア', en: 'Oceania' },
      items: [
        {
          code: 'AU',
          id: 'w-au',
          region: 'oceania',
          colorIndex: 0,
          name: { ja: 'オーストラリア', en: 'Australia' },
          capital: { ja: 'キャンベラ', en: 'Canberra' },
          decoys: [
            { ja: 'シドニー', en: 'Sydney' },
            { ja: 'メルボルン', en: 'Melbourne' },
            { ja: 'ブリスベン', en: 'Brisbane' }
          ],
          trivia: {
            ja: '首都キャンベラは、シドニーとメルボルンの誘致合戦の末に建設された計画都市です。',
            en: 'Canberra was purpose-built as a compromise capital between Sydney and Melbourne.'
          },
          isSmall: false,
          center: { x: 380, y: 422 },
          path: 'M 192 316 L 296 270 L 392 246 L 494 252 L 566 334 L 584 446 L 528 538 L 434 552 L 366 516 L 244 522 L 166 476 L 164 388 Z'
        },
        {
          code: 'NZ',
          id: 'w-nz',
          region: 'oceania',
          colorIndex: 1,
          name: { ja: 'ニュージーランド', en: 'New Zealand' },
          capital: { ja: 'ウェリントン', en: 'Wellington' },
          decoys: [
            { ja: 'オークランド', en: 'Auckland' },
            { ja: 'クライストチャーチ', en: 'Christchurch' },
            { ja: 'クイーンズタウン', en: 'Queenstown' }
          ],
          trivia: {
            ja: '首都ウェリントンは世界最南端の首都で、北島と南島の2大島からなります。',
            en: 'Wellington is the world\'s southernmost sovereign capital.'
          },
          isSmall: false,
          center: { x: 780, y: 548 },
          path: 'M 786 438 L 826 474 L 806 534 L 778 524 L 788 476 Z M 768 542 L 798 564 L 748 648 L 718 632 Z'
        },
        {
          code: 'PG',
          id: 'w-pg',
          region: 'oceania',
          colorIndex: 2,
          name: { ja: 'パプアニューギニア', en: 'Papua New Guinea' },
          capital: { ja: 'ポートモレスビー', en: 'Port Moresby' },
          decoys: [
            { ja: 'ラエ', en: 'Lae' },
            { ja: 'マダン', en: 'Madang' },
            { ja: 'マウントハーゲン', en: 'Mount Hagen' }
          ],
          trivia: {
            ja: '800以上の言語が話される、世界で最も言語的多様性に富む国です。',
            en: 'The most linguistically diverse nation on Earth, with over 800 languages spoken.'
          },
          isSmall: false,
          center: { x: 554, y: 162 },
          path: 'M 472 118 L 576 124 L 642 178 L 620 206 L 542 192 L 474 176 Z'
        },
        {
          code: 'SB',
          id: 'w-sb',
          region: 'oceania',
          colorIndex: 3,
          name: { ja: 'ソロモン諸島', en: 'Solomon Islands' },
          capital: { ja: 'ホニアラ', en: 'Honiara' },
          decoys: [
            { ja: 'ギゾ', en: 'Gizo' },
            { ja: 'アウキ', en: 'Auki' },
            { ja: 'キラキラ', en: 'Kirakira' }
          ],
          trivia: {
            ja: '南太平洋に浮かぶ約900以上の島々からなる美しい熱帯の島国です。',
            en: 'A tropical Melanesian archipelago of more than 900 islands in the South Pacific.'
          },
          isSmall: true,
          center: { x: 718, y: 204 },
          path: 'M 678 182 L 758 202 L 748 228 L 672 206 Z'
        },
        {
          code: 'NC',
          id: 'w-nc',
          region: 'oceania',
          colorIndex: 4,
          name: { ja: 'ニューカレドニア', en: 'New Caledonia' },
          capital: { ja: 'ヌメア', en: 'Noumea' },
          decoys: [
            { ja: 'ブーライユ', en: 'Bourail' },
            { ja: 'コネ', en: 'Kone' },
            { ja: 'イル・デ・パン', en: 'Isle of Pines' }
          ],
          trivia: {
            ja: '「天国にいちばん近い島」として知られ、世界最大級のラグーンが世界遺産です。',
            en: 'Home to one of the world\'s largest UNESCO-listed coral lagoons.'
          },
          isSmall: true,
          center: { x: 748, y: 344 },
          path: 'M 712 324 L 784 344 L 774 368 L 704 348 Z'
        },
        {
          code: 'FJ',
          id: 'w-fj',
          region: 'oceania',
          colorIndex: 5,
          name: { ja: 'フィジー', en: 'Fiji' },
          capital: { ja: 'スバ', en: 'Suva' },
          decoys: [
            { ja: 'ナンディ', en: 'Nadi' },
            { ja: 'ラウトカ', en: 'Lautoka' },
            { ja: 'ランバサ', en: 'Labasa' }
          ],
          trivia: {
            ja: '330以上の島々からなり、7人制ラグビーの強豪国として世界に知られます。',
            en: 'An archipelago of over 330 islands and a global powerhouse in rugby sevens.'
          },
          isSmall: true,
          center: { x: 874, y: 306 },
          path: 'M 848 282 L 898 286 L 902 326 L 852 328 Z'
        }
      ]
    }
  };

  global.MAP_PUZZLE_DATA = {
    japan: JAPAN_MAP,
    world: WORLD_REGIONS
  };
})(window);
