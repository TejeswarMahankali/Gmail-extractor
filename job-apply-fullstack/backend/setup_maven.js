const fs = require('fs');
const path = require('path');
const https = require('https');
const { execSync } = require('child_process');

const mavenDir = 'C:\\Users\\Admin\\.gemini\\antigravity\\scratch\\maven';
const zipPath = path.join(mavenDir, 'maven.zip');

if (!fs.existsSync(mavenDir)) {
  fs.mkdirSync(mavenDir, { recursive: true });
}

console.log('Downloading Apache Maven 3.9.6...');
const file = fs.createWriteStream(zipPath);

https.get('https://archive.apache.org/dist/maven/maven-3/3.9.6/binaries/apache-maven-3.9.6-bin.zip', (response) => {
  response.pipe(file);
  file.on('finish', () => {
    file.close(() => {
      console.log('Download complete. Extracting Maven...');
      try {
        execSync(`powershell -Command "Expand-Archive -Path '${zipPath}' -DestinationPath '${mavenDir}' -Force"`);
        console.log('Maven extracted successfully!');
      } catch (err) {
        console.error('Extraction error:', err.message);
      }
    });
  });
}).on('error', (err) => {
  fs.unlinkSync(zipPath);
  console.error('Download error:', err.message);
});
