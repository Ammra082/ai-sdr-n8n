document.addEventListener('DOMContentLoaded', () => {
    
    // --- Configuration ---
    // REPLACE THIS with your actual n8n Production Webhook URL
    const N8N_WEBHOOK_URL = 'https://reham78.app.n8n.cloud/webhook/ai-sdr';
    
    // REPLACE THIS with your actual Google Sheet View-Only Link
    const GOOGLE_SHEET_URL = 'https://docs.google.com/spreadsheets/d/1aMc9zYbtyHOxxAHKBQOpJ-NGfj-6mot4G9BtMSng7pc/edit?usp=sharing';
    
    // DOM Elements
    const form = document.getElementById('sdr-form');
    const successState = document.getElementById('success-state');
    const numLeadsInput = document.getElementById('numLeads');
    const rangeValueDisplay = document.getElementById('range-value');
    const submitBtn = document.getElementById('submit-btn');
    const btnText = document.getElementById('btn-text');
    const btnLoader = document.getElementById('btn-loader');
    const crmLink = document.getElementById('crm-link');
    const resetBtn = document.getElementById('reset-btn');

    // Setup CRM link dynamically
    crmLink.href = GOOGLE_SHEET_URL;

    // Update range slider display
    numLeadsInput.addEventListener('input', (e) => {
        rangeValueDisplay.textContent = e.target.value;
    });

    // Handle Form Submission
    form.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent page reload

        // 1. Set Loading State
        submitBtn.disabled = true;
        btnText.classList.add('hidden');
        btnLoader.classList.remove('hidden');

        // 2. Gather Form Data
        const formData = new FormData(form);
        const payload = {
            data: {
                fields: [
                    { label: 'Industry', value: formData.get('Industry') },
                    { label: 'Location', value: formData.get('Location') },
                    { label: 'Job title to target', value: formData.get('Job title to target') },
                    { label: 'Number of leads', value: formData.get('Number of leads') },
                    { label: 'Your service or product', value: formData.get('Your service or product') }
                ]
            }
        };

        // 3. Send POST Request to n8n Webhook
        try {
            const response = await fetch(N8N_WEBHOOK_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(payload) // Tally native structure
            });

            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }

            // 4. Show Success State
            form.classList.add('hidden');
            form.classList.remove('active');
            successState.classList.remove('hidden');
            
        } catch (error) {
            console.error('Error triggering AI Agent:', error);
            alert('Failed to connect to the AI Agent. Ensure your n8n tunnel is running and the webhook URL is correct.');
        } finally {
            // Revert Button State in case of error (or if they go back)
            submitBtn.disabled = false;
            btnText.classList.remove('hidden');
            btnLoader.classList.add('hidden');
        }
    });

    // Handle Reset Button
    resetBtn.addEventListener('click', () => {
        form.reset();
        rangeValueDisplay.textContent = '5';
        successState.classList.add('hidden');
        form.classList.remove('hidden');
        form.classList.add('active');
    });
});
