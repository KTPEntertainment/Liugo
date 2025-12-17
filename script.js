// --- 問題データの設定 ---
const questions = [
    {
        japanese: "① 私は君が必要です。",
        // 正しいリウ語の翻訳の単語リスト。この順序が正解。
        correctRiu: ["Ine", "byow", "una"],
        // 選択肢として提示する単語リスト。正解の単語と、混ぜるためのダミー単語を含める。
        wordBank: ["Ine", "byow", "una"],
        //ここににヒントを追加する。
        hint: "君=una 私=ine 必要だ・必要である=byow"
    },
    {
        japanese: "② 彼は大きい家を持っています。",
        correctRiu: ["Tee", "molis", "denal", "hom"],
        wordBank: ["molis", "Tee", "denal", "hom"],
        hint: "彼=tee 持っている=molis 家=hom 大きな=denal"
    },
    {
        japanese: "③ 彼は大きい家を持っていません (否定文)",
        correctRiu: ["Tee", "nu", "molis", "denal", "hom"],
        wordBank: ["molis", "Tee", "denal", "hom", "nu"],
        hint: "彼=tee 否定辞=nu 持っている=molis 家=hom 大きな=denal"
    },
    {
        japanese: "④ 君は私が必要ですか？(疑問文)",
        correctRiu: ["Una", "byow", "inu", "nii"],
        wordBank: ["Una", "byow", "inu", "nii"],
        hint: "君=una 私(英語のmeと同じ)=inu 必要だ・必要である=byow 疑問辞=nii"
    },
    {
        japanese: "⑤ 誰が大きい家を持っているのですか？(疑問詞)",
        correctRiu: ["Wisi", "molis", "denal", "hom", "nii"],
        wordBank: ["molis", "Wisi", "denal", "hom", "nii"],
        hint: "誰=wisi 持っている=molis 家=hom 大きな=denal 疑問辞=nii ※wsisiは疑問詞なので文頭にきます♡"
    },
    {
        japanese: "⑥ あなたはどこにいるのですか？(疑問詞)",
        correctRiu: ["Una", "razi", "wiba", "nii"],
        wordBank: ["Una", "razi", "wiba", "nii"],
        hint: "あなた=una 居る・存在する=razi どこ=wiba 疑問辞=nii"

    },
    {
        japanese: "⑦ 私は大きい家を持っていました。(過去,進行形)",
        correctRiu: ["Ine", "zio", "molis", "denal", "hom"],
        wordBank: ["Ine","molis", "zio", "denal", "hom"],
        hint: "私=ine 持っている=molis 家=hom 大きな=denal 過去コピュラ(~は~でった)=zio"
    },
    {
        japanese: "⑧ ここに来てください！(命令形)",
        correctRiu: ["Cuge", "kam", "noiba"],
        wordBank: ["Cuge", "kam", "noiba"],
        hint : "来る=kam ここ=noiba ~してください=cuge"
    },
    {
        japanese: "⑨ 彼の家は大きいです。",
        correctRiu: ["Tes", "hom", "zie", "denal"],
        wordBank: ["Tes", "hom", "zie", "denal"],
        hint: "彼の=tes 家=hom ~は~である=zie 大きな=denal"
    },
    {
        japanese: "⑩ 私は大きい家と小さい家を持ってます。",
        correctRiu: ["Ine", "molis", "denal", "hom", "lu", "smol", "hom"],
        wordBank: ["Ine", "molis", "denal", "hom", "lu", "smol", "hom"],
        hint: "私=ine 持っている=molis 家=hom 大きな=denal と=lu 小さい=smol"
    },

    // ここにさらに問題を追加できます。
];

let currentQuestionIndex = 0;
let currentCorrectAnswer = [];

// --- DOM要素の取得 ---
const japaneseSentenceEl = document.getElementById('japanese-sentence');
const translationAreaEl = document.getElementById('translation-area');
const wordBankEl = document.getElementById('word-bank');
const checkButton = document.getElementById('check-button');
const nextButton = document.getElementById('next-button');
const feedbackEl = document.getElementById('feedback');


// =======================================================
// ⭐ 効果音管理のための追加コード
// =======================================================

// Audioオブジェクトの作成 (効果音ファイルを指定)
// ブラウザがファイルを読み込む準備をしておく
const soundCorrect = new Audio('correct.mp3');
const soundIncorrect = new Audio('incorrect.mp3');
const soundFinish = new Audio('finish.mp3');

// 再生関数を定義 (新しい Audio() を使えば、前の音が鳴り終わるのを待たずに再生できる)
function playSound(audioFile) {
    // 新しいAudioインスタンスを作成し、再生する
    // これにより、連打しても音が途切れない
    const sound = new Audio(audioFile.src);
    sound.play().catch(error => {
        // オートプレイポリシーにより、ユーザー操作なしに音が再生できない場合のキャッチ
        // 最初のクリック時に再生が始まるようにすることが推奨される
        console.warn("効果音の再生に失敗しました (ユーザー操作が必要です):", error);
    });
}

// =======================================================
// ⭐ 以降のゲームロジック
// =======================================================


// --- ヘルパー関数 ---

// 配列をシャッフルする
function shuffleArray(array) {
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// --- ゲームロジック ---

// 問題をロードして表示する
function loadQuestion(index) {
    if (index >= questions.length) {
        // 全問終了時に効果音を鳴らす
        playSound(soundFinish);
        
        japaneseSentenceEl.textContent = "チャレンジ完了です！お疲れ様です🎉🎉";
        translationAreaEl.innerHTML = '<span class="placeholder">ゲーム終了</span>';
        wordBankEl.innerHTML = '';
        checkButton.style.display = 'none';
        nextButton.style.display = 'none';
        feedbackEl.style.display = 'none';
        return;
    }

    const question = questions[index];
    currentCorrectAnswer = question.correctRiu;

    // 1. 表示のリセット
    translationAreaEl.innerHTML = '<span class="placeholder">ここに単語をドラッグ＆ドロップしてください</span>';
    wordBankEl.innerHTML = '';
    feedbackEl.style.display = 'none';
    checkButton.disabled = true;
    checkButton.textContent = '確認';
    checkButton.classList.remove('incorrect');
    nextButton.style.display = 'none';

    // 2. 日本語の課題文を設定
    japaneseSentenceEl.textContent = question.japanese;

    // 3. 単語バンクに単語トークンを作成して配置
    const shuffledBank = shuffleArray([...question.wordBank]); // 元の配列を破壊しないようにコピー
    shuffledBank.forEach(word => {
        const token = createWordToken(word, 'bank');
        wordBankEl.appendChild(token);
    });

    // プレースホルダーの表示/非表示をチェック
    updateTranslationAreaDisplay();
}

// 単語トークン (ボタン) を作成する
function createWordToken(word, location) {
    const token = document.createElement('div');
    token.classList.add('word-token');
    token.textContent = word;
    token.dataset.word = word; // 単語データを保持
    token.dataset.location = location; // 'bank' or 'translation'

    token.addEventListener('click', handleTokenClick);

    return token;
}

// 単語トークンのクリック処理 (Duolingoスタイル)
function handleTokenClick(event) {
    const token = event.target;
    
    if (token.dataset.location === 'bank') {
        // 単語バンクから翻訳エリアへ移動
        if (translationAreaEl.querySelector('.placeholder')) {
            translationAreaEl.querySelector('.placeholder').remove();
        }
        token.dataset.location = 'translation';
        wordBankEl.removeChild(token);
        translationAreaEl.appendChild(token);
    } else {
        // 翻訳エリアから単語バンクへ移動 (単語を削除して元の場所に戻す)
        token.dataset.location = 'bank';
        translationAreaEl.removeChild(token);
        wordBankEl.appendChild(token);
    }

    updateTranslationAreaDisplay();
    updateCheckButtonState();
}

// 翻訳エリアが空かどうかに基づいてプレースホルダーとチェックボタンの状態を更新
function updateTranslationAreaDisplay() {
    const tokens = translationAreaEl.querySelectorAll('.word-token');
    const placeholder = translationAreaEl.querySelector('.placeholder');

    if (tokens.length === 0 && !placeholder) {
        // 単語がない場合にプレースホルダーを追加
        translationAreaEl.innerHTML = '<span class="placeholder">ここに単語をドラッグ＆ドロップしてください</span>';
    } else if (tokens.length > 0 && placeholder) {
        // 単語がある場合にプレースホルダーを削除
        placeholder.remove();
    }
}

// 確認ボタンの有効/無効を更新
function updateCheckButtonState() {
    const tokensInTranslation = translationAreaEl.querySelectorAll('.word-token');
    // 正しい単語数と一致するか、かつ1つ以上の単語がある場合に有効
    const isReady = tokensInTranslation.length === currentCorrectAnswer.length;
    checkButton.disabled = !isReady;
}


// 翻訳の正誤をチェックする
function checkTranslation() {
    const translatedTokens = translationAreaEl.querySelectorAll('.word-token');
    const userTranslation = Array.from(translatedTokens).map(token => token.dataset.word);

    // ユーザーの回答を文字列で結合
    const userString = userTranslation.join(' ');
    // 正解を文字列で結合
    const correctString = currentCorrectAnswer.join(' ');

    feedbackEl.style.display = 'block';

    if (userString === correctString) {
        // --- 正解の場合 ---
        playSound(soundCorrect); // 正解音を鳴らす

        feedbackEl.className = 'feedback correct';
        feedbackEl.innerHTML = `<strong>正解です！✅</strong><br>翻訳: ${correctString}`;
        checkButton.style.display = 'none';
        nextButton.style.display = 'block';

        // 正解した単語を無効化 (クリックで動かせなくする)
        translatedTokens.forEach(token => token.removeEventListener('click', handleTokenClick));
        
    } else {
        // --- 不正解の場合 ---
        playSound(soundIncorrect); // 不正解音を鳴らす

        feedbackEl.className = 'feedback incorrect';
        const currentHint = questions[currentQuestionIndex].hint;
        feedbackEl.innerHTML = `<strong>不正解です！❌</strong><br>もう一度並び替えてみましょう。<br>ヒント: <span class="spoiler">${currentHint}</span>`;

        // Spoilerのクリックイベントを追加
        const spoilerEl = feedbackEl.querySelector('.spoiler');
        if (spoilerEl) {
            spoilerEl.addEventListener('click', () => {
                spoilerEl.classList.toggle('revealed');
            });
        }
    }
}

// 次の問題に進む
function nextQuestion() {
    currentQuestionIndex++;
    checkButton.style.display = 'block'; // 次の問題のためにボタンを再表示
    loadQuestion(currentQuestionIndex);
}

// --- イベントリスナーの設定 ---
checkButton.addEventListener('click', checkTranslation);
nextButton.addEventListener('click', nextQuestion);

// --- ゲーム開始 ---
document.addEventListener('DOMContentLoaded', () => {
    loadQuestion(currentQuestionIndex);
});