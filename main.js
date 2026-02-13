
class JobListing extends HTMLElement {
    constructor() {
        super();
        this.attachShadow({ mode: "open" });
    }

    connectedCallback() {
        const job = JSON.parse(this.getAttribute("job"));
        const matchPercentage = Math.round(job.matchPercentage);

        // Conditionally render the "View Job" button only if a link exists.
        const viewJobButton = job.job_apply_link 
            ? `<a href="${job.job_apply_link}" target="_blank" rel="noopener noreferrer" class="view-job-button">View Job</a>`
            : '';

        this.shadowRoot.innerHTML = `
            <style>
                :host { display: block; }
                .job-card {
                    background: #fff;
                    border-radius: 10px;
                    box-shadow: 0 4px 12px rgba(0,0,0,0.08);
                    padding: 1.5rem;
                    display: flex;
                    flex-direction: column;
                    gap: 1rem;
                }
                .job-header h3 { margin: 0; color: #333; }
                .job-header p { margin: 0.25rem 0 0; color: #666; }
                .match-container {
                    display: flex;
                    align-items: center;
                    gap: 1.5rem;
                }
                .progress-circle {
                    width: 80px;
                    height: 80px;
                    border-radius: 50%;
                    background: conic-gradient(
                        #6a11cb ${matchPercentage * 3.6}deg,
                        #eee ${matchPercentage * 3.6}deg
                    );
                    display: flex;
                    justify-content: center;
                    align-items: center;
                }
                .progress-circle::before {
                    content: '' ;
                    width: 65px;
                    height: 65px;
                    border-radius: 50%;
                    background: #fff;
                }
                .progress-text {
                    position: absolute;
                    font-size: 1.2rem;
                    font-weight: 600;
                    color: #6a11cb;
                }
                .suggestions-container h4 {
                    margin: 0 0 0.5rem 0;
                    color: #333;
                }
                .suggestions-container ul {
                    margin: 0;
                    padding-left: 1.2rem;
                    color: #555;
                }
                .job-footer {
                    text-align: right;
                }
                .view-job-button {
                    background-color: #6a11cb;
                    color: #fff;
                    border: none;
                    padding: 0.6rem 1.2rem;
                    border-radius: 5px;
                    cursor: pointer;
                    text-decoration: none;
                    font-weight: 600;
                    transition: background-color 0.3s ease;
                }
                .view-job-button:hover { background-color: #2575fc; }
            </style>
            <div class="job-card">
                <div class="job-header">
                    <h3>${job.job_title}</h3>
                    <p>${job.employer_name}</p>
                </div>
                <div class="match-container">
                    <div class="progress-circle">
                        <span class="progress-text">${matchPercentage}%</span>
                    </div>
                    <div class="suggestions-container">
                        <h4>Resume Suggestions:</h4>
                        <ul>
                            ${job.suggestions.map(suggestion => `<li>${suggestion}</li>`).join("")}
                        </ul>
                    </div>
                </div>
                <div class="job-footer">
                    ${viewJobButton}
                </div>
            </div>
        `;
    }
}
customElements.define("job-listing", JobListing);

const apiKey = '51a0ce477emshed0932dd3fba851p153c4fjsn673189c68b95';
let resumeText = "";

const dropZone = document.querySelector('.drop-zone');
const fileInput = document.getElementById('resume-file');
const fileStatus = document.querySelector('.file-status');

dropZone.addEventListener('click', () => fileInput.click());
fileInput.addEventListener('change', (e) => handleFile(e.target.files[0]));

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const file = e.dataTransfer.files[0];
    handleFile(file);
});

async function handleFile(file) {
    if (!file) {
        fileStatus.textContent = "No file selected.";
        return;
    }

    fileStatus.textContent = `File selected: ${file.name}`;
    const resultsSection = document.getElementById("results-section");

    resultsSection.innerHTML = "<p>Reading your resume...</p>";
    try {
        resumeText = await getResumeText(file);
        resultsSection.innerHTML = "<p>Resume uploaded successfully. Searching for initial job matches...</p>";
        await searchJobs();
    } catch (error) {
        console.error("Error:", error);
        resultsSection.innerHTML = `<p>Error: ${error.message}</p>`;
        fileStatus.textContent = `Error: ${error.message}`;
        resumeText = "";
    }
}

document.querySelector('.cta-button').addEventListener('click', function(e) {
    e.preventDefault();
    document.querySelector(this.getAttribute('href')).scrollIntoView({ behavior: 'smooth' });
});

document.getElementById("search-button").addEventListener("click", async () => {
    await searchJobs();
});

async function searchJobs() {
    const queryInput = document.getElementById("search-query");
    const query = queryInput.value.trim();
    const resultsSection = document.getElementById("results-section");

    if (!resumeText) {
        resultsSection.innerHTML = "<p>Please upload your resume first.</p>";
        return;
    }

    const searchQuery = query || "PMET jobs in Singapore";
    
    if (!query) {
        queryInput.value = searchQuery;
    }

    if (!apiKey) {
        resultsSection.innerHTML = '<p>Error: API key is not set. Please add your JSearch API key in main.js.</p>';
        return;
    }

    resultsSection.innerHTML = `<p>Searching for '${searchQuery}' jobs...</p>`;

    try {
        const url = `https://jsearch.p.rapidapi.com/search?query=${encodeURIComponent(searchQuery)}&num_pages=1`;
        const options = {
            method: 'GET',
            headers: { 'X-RapidAPI-Key': apiKey, 'X-RapidAPI-Host': 'jsearch.p.rapidapi.com' }
        };

        const response = await fetch(url, options);
        if (!response.ok) {
            let errorDetails = `API request failed with status ${response.status}: ${response.statusText}`;
            try {
                const errorData = await response.json();
                if (errorData && errorData.message) {
                    errorDetails = `API Error: ${errorData.message}`;
                }
            } catch (e) { /* Response not JSON */ }
            throw new Error(errorDetails);
        }
        
        const result = await response.json();
        const jobs = result.data;
        processResume(resumeText, jobs);

    } catch (error) {
        console.error("Error:", error);
        resultsSection.innerHTML = `<p>Error: ${error.message}</p>`;
    }
}

async function getResumeText(file) {
    const fileExtension = file.name.split('.').pop().toLowerCase();
    if (fileExtension === "txt") return readTextFile(file);
    if (fileExtension === "pdf") return readPdfFile(file);
    if (fileExtension === "docx") return readDocxFile(file);
    throw new Error("Unsupported file type. Please upload .txt, .pdf, or .docx");
}

function readTextFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => resolve(event.target.result);
        reader.onerror = () => reject(new Error("Failed to read .txt file."));
        reader.readAsText(file);
    });
}

function readPdfFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const pdf = await pdfjsLib.getDocument({ data: event.target.result }).promise;
                let fullText = "";
                for (let i = 1; i <= pdf.numPages; i++) {
                    const page = await pdf.getPage(i);
                    const textContent = await page.getTextContent();
                    fullText += textContent.items.map(item => item.str).join(" ");
                }
                resolve(fullText);
            } catch (error) { reject(new Error("Failed to parse PDF file.")); }
        };
        reader.onerror = () => reject(new Error("Failed to read PDF file."));
        reader.readAsArrayBuffer(file);
    });
}

function readDocxFile(file) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = async (event) => {
            try {
                const result = await mammoth.extractRawText({ arrayBuffer: event.target.result });
                resolve(result.value);
            } catch (error) { reject(new Error("Failed to parse DOCX file.")); }
        };
        reader.onerror = () => reject(new Error("Failed to read DOCX file."));
        reader.readAsArrayBuffer(file);
    });
}

function processResume(resumeText, jobs) {
    const resultsSection = document.getElementById("results-section");
    resultsSection.innerHTML = "";

    if (!jobs || jobs.length === 0) {
        resultsSection.innerHTML = "<p>No job listings found for your search. Try a different keyword.</p>";
        return;
    }

    const processedJobs = jobs.map(job => {
        const { matchPercentage, suggestions } = calculateMatch(resumeText.toLowerCase(), job);
        return { ...job, matchPercentage, suggestions };
    });

    processedJobs.sort((a, b) => b.matchPercentage - a.matchPercentage);

    processedJobs.forEach(job => {
        const jobListing = document.createElement("job-listing");
        jobListing.setAttribute("job", JSON.stringify(job));
        resultsSection.appendChild(jobListing);
    });
}

function calculateMatch(resumeText, job) {
    const jobText = `${job.job_title || ''} ${job.job_description || ''}`.toLowerCase();
    const resumeWords = new Set(resumeText.split(/\W+/).filter(word => word.length > 2));
    const jobWords = new Set(jobText.split(/\W+/).filter(word => word.length > 3));

    let matchedKeywords = 0;
    const suggestions = [];

    jobWords.forEach(word => {
        if (resumeWords.has(word)) {
            matchedKeywords++;
        } else {
            if (suggestions.length < 5) {
                suggestions.push(`Consider adding the keyword: '${word}'`);
            }
        }
    });

    const matchPercentage = jobWords.size > 0 ? (matchedKeywords / jobWords.size) * 100 : 0;

    if (matchPercentage < 100 && suggestions.length === 0) {
        suggestions.push("Highlight your relevant skills more prominently.");
    }

    return { matchPercentage: Math.round(matchPercentage), suggestions };
}
