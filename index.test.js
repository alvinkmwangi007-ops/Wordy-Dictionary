// Mock DOM elements BEFORE importing index.js
document.body.innerHTML = `
    <div id="searchHeader" class="searchHeader">
        <input type="text" id="searchInput" placeholder="Type a word...">
        <button id="searchButton">Find</button>
    </div>
    <div id="resultBody" class="hidden"></div>
`;

// Import functions
const { getWordData, displayWordData } = require('./index.js');

const searchButton = document.getElementById('searchButton');
const searchInput = document.getElementById('searchInput');
const resultBody = document.getElementById('resultBody');

// Test data
const mockWordData = {
    word: 'hello',
    phonetic: '/həˈloʊ/',
    phonetics: [
        { text: '/həˈloʊ/', audio: 'https://example.com/audio.mp3' }
    ],
    meanings: [
        {
            partOfSpeech: 'interjection',
            definitions: [
                {
                    definition: 'Used as a greeting or to begin a conversation.',
                    example: 'Hello, how are you?'
                }
            ]
        }
    ]
};

// Test: getWordData function with valid word
describe('getWordData function', () => {
    test('should fetch word data successfully', async () => {
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([mockWordData])
            })
        );

        const result = await getWordData('hello');
        expect(result).toEqual(mockWordData);
        expect(fetch).toHaveBeenCalledWith(
            'https://api.dictionaryapi.dev/api/v2/entries/en/hello'
        );
    });

    test('should return null when fetch fails', async () => {
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: false
            })
        );

        const result = await getWordData('invalidword');
        expect(result).toBeNull();
    });

    test('should handle network errors', async () => {
        global.fetch = jest.fn(() =>
            Promise.reject(new Error('Network error'))
        );

        const result = await getWordData('hello');
        expect(result).toBeNull();
    });
});

// Test: displayWordData function
describe('displayWordData function', () => {
    test('should display word data correctly', () => {
        displayWordData(mockWordData);
        
        const wordTitle = document.querySelector('.wordTitle');
        const definition = document.querySelector('.definition');
        
        expect(wordTitle.textContent).toBe('hello');
        expect(definition.textContent).toContain('Used as a greeting');
    });

    test('should display example if available', () => {
        displayWordData(mockWordData);
        
        const example = document.querySelector('.example');
        expect(example).toBeTruthy();
        expect(example.textContent).toContain('Hello, how are you?');
    });

    test('should display phonetic if available', () => {
        displayWordData(mockWordData);
        
        const phonetic = document.querySelector('.phonetic');
        expect(phonetic.textContent).toBe('/həˈloʊ/');
    });

    test('should display part of speech', () => {
        displayWordData(mockWordData);
        
        const partOfSpeech = document.querySelector('.partOfSpeech');
        expect(partOfSpeech.textContent).toContain('interjection');
    });

    test('should add audio button if audio available', () => {
        displayWordData(mockWordData);
        
        const audioBtn = document.querySelector('.audioBtn');
        expect(audioBtn).toBeTruthy();
        expect(audioBtn.textContent).toContain('🔊');
    });

    test('should remove hidden class from resultBody', () => {
        resultBody.classList.add('hidden');
        displayWordData(mockWordData);
        
        expect(resultBody.classList.contains('hidden')).toBe(false);
    });
});

// Test: Search functionality
describe('Search functionality', () => {
    beforeEach(() => {
        searchInput.value = '';
        resultBody.classList.add('hidden');
    });

    test('should search for a word when Find button is clicked', async () => {
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: true,
                json: () => Promise.resolve([mockWordData])
            })
        );

        searchInput.value = 'hello';
        
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true
        });
        
        searchButton.dispatchEvent(clickEvent);
        
        // Wait for async operation
        await new Promise(resolve => setTimeout(resolve, 100));
    });

    test('should show error message for invalid word', async () => {
        global.fetch = jest.fn(() =>
            Promise.resolve({
                ok: false
            })
        );

        searchInput.value = 'invalidword';
        
        const clickEvent = new MouseEvent('click', {
            bubbles: true,
            cancelable: true
        });
        
        searchButton.dispatchEvent(clickEvent);
        
        await new Promise(resolve => setTimeout(resolve, 100));
        
        expect(resultBody.innerHTML).toContain('Word not found');
    });
});
