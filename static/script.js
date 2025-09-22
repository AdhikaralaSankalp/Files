function handleKeyPress(event) {
    if (event.key === "Enter") {
        searchWord();
    }
}

function searchWord() {
    const word = document.getElementById("wordInput").value;
    if (!word) return;

    fetch("/get_word", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ word: word })
    })
    .then(response => response.json())
    .then(data => {
        const resultDiv = document.getElementById("result");
        resultDiv.innerHTML = "";

        if (data.error) {
            resultDiv.innerHTML = `<p style="color:red;">${data.error}</p>`;
            return;
        }

        let content = `<div class="result-box"><strong>${data.word}</strong> <em>${data.phonetic || ""}</em>`;

        // Add audio pronunciation if available
        if (data.audio) {
            content += `<br><button class="audio-btn" onclick="playAudio('${data.audio}')">🔊 Play Pronunciation</button>`;
        }

        content += `</div>`;

        data.meanings.forEach(meaning => {
            const boxClass = meaning.partOfSpeech.toLowerCase();
            let defs = "";
            meaning.definitions.forEach(def => {
                defs += `<li>
                            ${def.definition} 
                            ${def.example ? `<br><em>Example: ${def.example}</em>` : ""}
                            ${def.synonyms && def.synonyms.length ? `<br><strong>Synonyms:</strong> ${def.synonyms.join(", ")}` : ""}
                            ${def.antonyms && def.antonyms.length ? `<br><strong>Antonyms:</strong> ${def.antonyms.join(", ")}` : ""}
                        </li>`;
            });

            content += `
                <div class="result-box ${boxClass}">
                    <span class="speaker" onclick="speak('${meaning.partOfSpeech}: ${meaning.definitions[0].definition}')">🔊</span>
                    <p><strong>${meaning.partOfSpeech}</strong></p>
                    <ul>${defs}</ul>
                </div>`;
        });

        resultDiv.innerHTML = content;
    })
    .catch(err => console.error(err));
}

function speak(text) {
    fetch("/speak", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text })
    });
}

function playAudio(url) {
    const audio = new Audio(url);
    audio.play();
}
