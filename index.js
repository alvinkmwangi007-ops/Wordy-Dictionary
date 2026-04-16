const searchButton = typeof document !== 'undefined' ? document.getElementById('searchButton') : null;
const searchInput = typeof document !== 'undefined' ? document.getElementById('searchInput') : null;
const resultBody = typeof document !== 'undefined' ? document.getElementById('resultBody') : null;

///Definition of the logic to be executed when the form is submitted

async function getWordData(word) {
    try {
        const response = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
        if (!response.ok) {
            throw new Error('Word not found');
        }
        const data = await response.json();
        return data[0];
    } catch (error) {
        console.error('Error fetching word data:', error);
        return null;
    }
}

function displayWordData(data) {
    const meaning = data.meanings[0];
    const definition = meaning.definitions[0].definition;
    const example = meaning.definitions[0].example || '';
    const partOfSpeech = meaning.partOfSpeech || 'Word';
    const phonetic = data.phonetic || data.phonetics[0]?.text || '';
    const audioSrc = data.phonetics.find(p => p.audio)?.audio || '';
    
    resultBody.innerHTML = `
        <div class="wordCard">
            <div class="wordHeader">
                <h1 class="wordTitle">${data.word}</h1>
                ${audioSrc ? `<button class="audioBtn" onclick="document.querySelector('audio').play()" title="Play pronunciation">🔊</button>` : ''}
            </div>
            <p class="phonetic">${phonetic}</p>
            <p class="partOfSpeech"><em>${partOfSpeech}</em></p>
            <div class="definitionBox">
                <h3>Definition</h3>
                <p class="definition">${definition}</p>
                ${example ? `<p class="example"><strong>Example:</strong> "${example}"</p>` : ''}
            </div>
            ${audioSrc ? `<audio style="display:none;" controls><source src="${audioSrc}" type="audio/mpeg"></audio>` : ''}
        </div>
    `;
    resultBody.classList.remove('hidden');
}

// Only attach event listener if in browser environment
if (searchButton) {
    searchButton.addEventListener('click', async (event) => {
        event.preventDefault();
        const word = searchInput.value.trim();
        if (word) {
            const wordData = await getWordData(word);
            if (wordData) {
                displayWordData(wordData);
                resultBody.classList.remove('hidden');
            } else {
                resultBody.innerHTML = '<p>Word not found. Please try another word.</p>';
                resultBody.classList.remove('hidden');
            }
        }
    });
}

// Export for testing
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { getWordData, displayWordData };
}
