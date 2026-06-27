import { NmapProvider } from './src/providers/discovery/NmapProvider';
import { AiAnalyzer } from './src/intelligence/AiAnalyzer';
import { ExploitRecommender } from './src/intelligence/ExploitRecommender';

console.log('--- STARTING ARCHITECTURE TEST ---');

// Init modules
AiAnalyzer.getInstance();
ExploitRecommender.getInstance();
const nmap = new NmapProvider();

// Run mock scan
nmap.execute({ target: '192.168.1.100' }).then(() => {
  setTimeout(() => {
    console.log('--- TEST COMPLETE ---');
    process.exit(0);
  }, 10000);
});
