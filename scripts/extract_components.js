const fs = require('fs');
const content = fs.readFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/@!do', 'utf8');

// Component 1: warp-carousel.tsx (lines 88 to 1534)
// Demo 1: demo.tsx (lines 1538 to 1550)
// Component 2: dither-helix-carousel.tsx (lines 1592 to 2778)
// Demo 2: demo.tsx (lines 2782 to 2804)

const lines = content.split('\n');

const warpCarouselCode = lines.slice(87, 1534).join('\n');
const warpDemoCode = lines.slice(1537, 1551).join('\n');

const helixCarouselCode = lines.slice(1591, 2778).join('\n');
const helixDemoCode = lines.slice(2781, 2804).join('\n');

fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/components/ui/warp-carousel.tsx', warpCarouselCode.trim() + '\n');
fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/components/ui/warp-carousel-demo.tsx', warpDemoCode.trim() + '\n');

fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/components/ui/dither-helix-carousel.tsx', helixCarouselCode.trim() + '\n');
fs.writeFileSync('c:/Users/harsh/OneDrive/Desktop/HarshGuruJi/site/components/ui/dither-helix-carousel-demo.tsx', helixDemoCode.trim() + '\n');

console.log('Components successfully extracted to components/ui/');
console.log('warp-carousel.tsx lines:', warpCarouselCode.split('\n').length);
console.log('dither-helix-carousel.tsx lines:', helixCarouselCode.split('\n').length);
