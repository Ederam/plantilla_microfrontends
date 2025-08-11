import obfuscator from 'javascript-obfuscator';
import fs from 'fs';
import path from 'path';

const distPath = path.resolve('./dist/apps/MF_OrquestadorPrincipal');

function obfuscateFolder(folder) {
  fs.readdirSync(folder).forEach(file => {
    const filePath = path.join(folder, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      obfuscateFolder(filePath);
    } else if (file.endsWith('.js')) {
      const code = fs.readFileSync(filePath, 'utf8');
      const obfuscated = obfuscator.obfuscate(code, {
        compact: true,
        controlFlowFlattening: true,
        deadCodeInjection: true,
        stringArray: true,
        stringArrayThreshold: 0.75
      }).getObfuscatedCode();

      fs.writeFileSync(filePath, obfuscated, 'utf8');      
    }
  });
}

obfuscateFolder(distPath);
