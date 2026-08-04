import type { Difficulty, Question } from '@/interfaces/question.interface'

export const questionBank: Record<Difficulty, Question[]> = {
  easy: [
    {
      en: 'Ali has 8 apples. His mother gives him 5 more apples.',
      ms: 'Ali mempunyai 8 biji epal. Ibunya memberikan 5 biji epal lagi kepadanya.',
      operation: 'addition',
    },
    {
      en: 'Sarah has 20 candies. She gives 6 candies to her friend.',
      ms: 'Sarah mempunyai 20 biji gula-gula. Dia memberikan 6 biji gula-gula kepada kawannya.',
      operation: 'subtraction',
    },
    {
      en: 'John collected 12 stickers. His uncle gave him 4 more stickers.',
      ms: 'John mengumpul 12 keping pelekat. Bapa saudaranya memberikan 4 keping pelekat lagi kepadanya.',
      operation: 'addition',
    },
    {
      en: 'Emma has 18 balloons. 7 balloons burst.',
      ms: 'Emma mempunyai 18 biji belon. 7 biji belon telah pecah.',
      operation: 'subtraction',
    },
    {
      en: 'There are 9 birds on a tree. 3 more birds arrive.',
      ms: 'Terdapat 9 ekor burung di atas pokok. 3 ekor burung lagi datang.',
      operation: 'addition',
    },
    {
      en: 'David has 15 marbles. He loses 5 marbles.',
      ms: 'David mempunyai 15 biji guli. Dia kehilangan 5 biji guli.',
      operation: 'subtraction',
    },
    {
      en: 'Lisa has 10 pencils. Her teacher gives her 8 more pencils.',
      ms: 'Lisa mempunyai 10 batang pensel. Gurunya memberikan 8 batang pensel lagi.',
      operation: 'addition',
    },
    {
      en: 'A basket contains 16 oranges. 4 oranges are taken out.',
      ms: 'Sebuah bakul mengandungi 16 biji oren. 4 biji oren telah diambil keluar.',
      operation: 'subtraction',
    },
    {
      en: 'There are 14 fish in a pond. 6 more fish are added.',
      ms: 'Terdapat 14 ekor ikan di dalam kolam. 6 ekor ikan lagi ditambah.',
      operation: 'addition',
    },
    {
      en: 'A boy has 19 toy cars. He gives away 7 toy cars.',
      ms: 'Seorang budak mempunyai 19 buah kereta mainan. Dia memberikan 7 buah kereta mainan.',
      operation: 'subtraction',
    },
  ],

  intermediate: [
    {
      en: 'Ali has 8 apples. His mother gives him 5 more apples.',
      ms: 'Ali mempunyai 8 biji epal. Ibunya memberikan 5 biji epal lagi kepadanya.',
      operation: 'addition',
    },
    {
      en: 'Sarah has 20 candies. She gives 6 candies to her friend.',
      ms: 'Sarah mempunyai 20 biji gula-gula. Dia memberikan 6 biji gula-gula kepada kawannya.',
      operation: 'subtraction',
    },
    {
      en: 'A farmer has 6 rows of mango trees. Each row has 8 trees.',
      ms: 'Seorang petani mempunyai 6 baris pokok mangga. Setiap baris mempunyai 8 pokok mangga.',
      operation: 'multiply',
    },
    {
      en: '24 sweets are shared equally among 6 children.',
      ms: '24 biji gula-gula dibahagikan sama rata kepada 6 orang kanak-kanak.',
      operation: 'divide',
    },
    {
      en: 'A shop sold 4 boxes. Each box contains 10 pencils.',
      ms: 'Sebuah kedai menjual 4 kotak. Setiap kotak mengandungi 10 batang pensel.',
      operation: 'multiply',
    },
    {
      en: '30 oranges are shared equally among 5 baskets.',
      ms: '30 biji oren dibahagikan sama rata ke dalam 5 bakul.',
      operation: 'divide',
    },
    {
      en: 'There are 25 books. The library receives 15 more books.',
      ms: 'Terdapat 25 buah buku. Perpustakaan menerima 15 buah buku lagi.',
      operation: 'addition',
    },
    {
      en: 'A class has 40 students. 8 students are absent.',
      ms: 'Sebuah kelas mempunyai 40 orang murid. 8 orang murid tidak hadir.',
      operation: 'subtraction',
    },
    {
      en: 'There are 7 bags. Each bag contains 5 marbles.',
      ms: 'Terdapat 7 beg. Setiap beg mengandungi 5 biji guli.',
      operation: 'multiply',
    },
    {
      en: '36 cookies are shared equally among 9 children.',
      ms: '36 keping biskut dibahagikan sama rata kepada 9 orang kanak-kanak.',
      operation: 'divide',
    },
  ],

  advanced: [
    {
      en: 'Ali has 8 apples. His mother gives him 5 more apples. How many apples does Ali have now?',
      ms: 'Ali mempunyai 8 biji epal. Ibunya memberikan 5 biji epal lagi kepadanya. Berapakah jumlah epal Ali sekarang?',
      operation: 'addition',
      answer: 13,
      working: '8 + 5 = 13',
    },
    {
      en: 'Sarah has 20 candies. She gives 6 candies to her friend. How many candies are left?',
      ms: 'Sarah mempunyai 20 biji gula-gula. Dia memberikan 6 biji gula-gula kepada kawannya. Berapakah baki gula-gula yang tinggal?',
      operation: 'subtraction',
      answer: 14,
      working: '20 - 6 = 14',
    },
    {
      en: 'A farmer has 6 rows of mango trees. Each row has 8 trees. How many trees are there altogether?',
      ms: 'Seorang petani mempunyai 6 baris pokok mangga. Setiap baris mempunyai 8 pokok mangga. Berapakah jumlah pokok mangga semuanya?',
      operation: 'multiply',
      answer: 48,
      working: '6 × 8 = 48',
    },
    {
      en: '24 sweets are shared equally among 6 children. How many sweets does each child get?',
      ms: '24 biji gula-gula dibahagikan sama rata kepada 6 orang kanak-kanak. Berapakah gula-gula yang diterima oleh setiap kanak-kanak?',
      operation: 'divide',
      answer: 4,
      working: '24 ÷ 6 = 4',
    },
    {
      en: 'A shop sold 4 boxes. Each box contains 10 pencils. How many pencils were sold?',
      ms: 'Sebuah kedai menjual 4 kotak. Setiap kotak mengandungi 10 batang pensel. Berapakah jumlah pensel yang dijual?',
      operation: 'multiply',
      answer: 40,
      working: '4 × 10 = 40',
    },
    {
      en: '30 oranges are shared equally among 5 baskets. How many oranges are in each basket?',
      ms: '30 biji oren dibahagikan sama rata ke dalam 5 bakul. Berapakah bilangan oren dalam setiap bakul?',
      operation: 'divide',
      answer: 6,
      working: '30 ÷ 5 = 6',
    },
    {
      en: 'There are 25 books. The library receives 15 more books. How many books are there now?',
      ms: 'Terdapat 25 buah buku. Perpustakaan menerima 15 buah buku lagi. Berapakah jumlah buku sekarang?',
      operation: 'addition',
      answer: 40,
      working: '25 + 15 = 40',
    },
    {
      en: 'A class has 40 students. 8 students are absent. How many students are present?',
      ms: 'Sebuah kelas mempunyai 40 orang murid. 8 orang murid tidak hadir. Berapakah murid yang hadir?',
      operation: 'subtraction',
      answer: 32,
      working: '40 - 8 = 32',
    },
    {
      en: 'There are 7 bags. Each bag contains 5 marbles. How many marbles are there altogether?',
      ms: 'Terdapat 7 beg. Setiap beg mengandungi 5 biji guli. Berapakah jumlah guli semuanya?',
      operation: 'multiply',
      answer: 35,
      working: '7 × 5 = 35',
    },
    {
      en: '36 cookies are shared equally among 9 children. How many cookies does each child get?',
      ms: '36 keping biskut dibahagikan sama rata kepada 9 orang kanak-kanak. Berapakah biskut yang diterima oleh setiap kanak-kanak?',
      operation: 'divide',
      answer: 4,
      working: '36 ÷ 9 = 4',
    },
  ],
}
