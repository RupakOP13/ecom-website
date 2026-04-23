const fs = require('fs');
const path = require('path');

const replacements = {
    '⚡ NexaBuy': '<i class="bx bxs-bolt" style="color: var(--accent)"></i> NexaBuy',
    '🛒': '<i class="bx bx-cart"></i>',
    '📋': '<i class="bx bx-list-ul"></i>',
    '⚙️': '<i class="bx bx-cog"></i>',
    '🗑️': '<i class="bx bx-trash"></i>',
    '⚠️': '<i class="bx bx-error-alt"></i>',
    '🔒': '<i class="bx bx-lock-alt"></i>',
    '✅': '<i class="bx bx-check-circle"></i>',
    '❌': '<i class="bx bx-x-circle"></i>',
    'ℹ️': '<i class="bx bx-info-circle"></i>',
    '🔍': '<i class="bx bx-search"></i>',
    '⭐': '<i class="bx bxs-star" style="color: var(--warning)"></i>'
};

function processDir(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            processDir(fullPath);
        } else if (fullPath.endsWith('.html') || fullPath.endsWith('.js')) {
            let content = fs.readFileSync(fullPath, 'utf8');
            let changed = false;

            // Ensure Boxicons is included in HTML files
            if (fullPath.endsWith('.html') && !content.includes('boxicons.min.css')) {
                content = content.replace(
                    '<link rel="stylesheet" href="/css/style.css">',
                    '<link rel="stylesheet" href="/css/style.css">\n    <link href="https://unpkg.com/boxicons@2.1.4/css/boxicons.min.css" rel="stylesheet">'
                );
                changed = true;
            }

            for (const [emoji, icon] of Object.entries(replacements)) {
                if (content.includes(emoji)) {
                    content = content.split(emoji).join(icon);
                    changed = true;
                }
            }

            if (changed) {
                fs.writeFileSync(fullPath, content, 'utf8');
                console.log('Updated:', fullPath);
            }
        }
    }
}

processDir(path.join(__dirname, 'public'));
console.log('Icon replacement complete!');
