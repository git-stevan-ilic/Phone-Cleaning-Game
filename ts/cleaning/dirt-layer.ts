/*--Initial-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export type DirtType = "smudge" | "grime" | "dust" | "lint" | "sticky" | "sand";

export interface Point{
    x: number;
    y: number;
}
export interface NormalizedRect{
    x:      number;
    y:      number;
    width:  number;
    height: number;
}
export interface DirtSpec{
    type:  DirtType;
    count: number;
    area:  NormalizedRect | null;
}
export interface LayoutMargin{
    top:    number;
    right:  number;
    bottom: number;
    left:   number;
}
export interface DirtLayerOptions{
    canvas:         HTMLCanvasElement;
    image:          HTMLImageElement;
    dirt:           DirtSpec[];
    seed:           number;
    brushSize:      number;
    margin:         LayoutMargin;
    visibleOpacity: number;
}
export interface DirtLayer{
    resize:            ()=>void;
    render:            ()=>void;
    scrubTo:           (point:Point, strength:number)=>void;
    endStroke:         ()=>void;
    clearAll:          ()=>void;
    getCleanFraction:  ()=>number;
    isOnPhone:         (point:Point)=>boolean;
    toNormalized:      (point:Point)=>Point;
    toClient:          (point:Point)=>Point;
    getDirtiestPoint:  ()=>Point | null;
    drawMagnifier:     (source:Point, lens:Point, radius:number, zoom:number)=>void;
    destroy:           ()=>void;
}

const maxDirtSize     = 768;
const sampleStride    = 4;
const alphaThreshold  = 24;
const measureInterval = 120;
const hintGrid        = 8;
const fullArea:NormalizedRect = {x:0, y:0, width:1, height:1};
const sandColors      = ["214, 190, 140", "196, 170, 120", "232, 214, 170", "160, 135, 95"];

/*--Random------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function createRandom(seed:number):()=>number{
    let state = seed >>> 0;
    return ()=>{
        state = (state + 0x6D2B79F5) >>> 0;
        let value = state;
        value = Math.imul(value ^ (value >>> 15), value | 1);
        value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
        return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
    };
};
function between(random:()=>number, min:number, max:number):number{
    return min + random() * (max - min);
};

/*--Dirt Painting-----------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function paintSmudge(context:CanvasRenderingContext2D, random:()=>number, x:number, y:number, size:number):void{
    const gradient = context.createRadialGradient(0, 0, 0, 0, 0, size);
    gradient.addColorStop(0, "rgba(110, 92, 64, 0.42)");
    gradient.addColorStop(1, "rgba(110, 92, 64, 0)");
    context.save();
    context.translate(x, y);
    context.rotate(between(random, 0, Math.PI));
    context.scale(1, between(random, 0.55, 0.85));
    context.fillStyle = gradient;
    context.beginPath();
    context.arc(0, 0, size, 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(95, 80, 55, 0.18)";
    context.lineWidth   = Math.max(1, size * 0.035);
    for(let ring = 1; ring <= 6; ring++){
        context.beginPath();
        context.ellipse(0, 0, size * ring / 7, size * ring / 9, 0, Math.PI * 0.1, Math.PI * 1.7);
        context.stroke();
    }
    context.restore();
};
function paintGrime(context:CanvasRenderingContext2D, random:()=>number, x:number, y:number, size:number):void{
    const blobs = Math.round(between(random, 3, 7));
    context.fillStyle = "rgba(58, 44, 30, 0.55)";
    for(let blob = 0; blob < blobs; blob++){
        context.beginPath();
        context.arc(x + between(random, -size, size), y + between(random, -size, size), between(random, size * 0.3, size * 0.7), 0, Math.PI * 2);
        context.fill();
    }
};
function paintDust(context:CanvasRenderingContext2D, random:()=>number, x:number, y:number, size:number):void{
    context.fillStyle = `rgba(205, 200, 188, ${between(random, 0.55, 0.85)})`;
    context.beginPath();
    context.arc(x, y, size, 0, Math.PI * 2);
    context.fill();
};
function paintLint(context:CanvasRenderingContext2D, random:()=>number, x:number, y:number, size:number):void{
    const fibers = Math.round(between(random, 3, 7));
    context.strokeStyle = "rgba(150, 148, 152, 0.9)";
    context.lineCap     = "round";
    for(let fiber = 0; fiber < fibers; fiber++){
        const startX = x + between(random, -size, size);
        const startY = y + between(random, -size, size);
        context.lineWidth = between(random, size * 0.08, size * 0.16);
        context.beginPath();
        context.moveTo(startX, startY);
        context.bezierCurveTo(startX + between(random, -size, size), startY + between(random, -size, size), startX + between(random, -size, size), startY + between(random, -size, size), startX + between(random, -size, size), startY + between(random, -size, size));
        context.stroke();
    }
};
function paintSticky(context:CanvasRenderingContext2D, random:()=>number, x:number, y:number, size:number):void{
    const gradient = context.createRadialGradient(x, y, 0, x, y, size);
    gradient.addColorStop(0, "rgba(168, 112, 32, 0.30)");
    gradient.addColorStop(0.8, "rgba(168, 112, 32, 0.18)");
    gradient.addColorStop(1, "rgba(120, 78, 20, 0)");
    context.fillStyle   = gradient;
    context.beginPath();
    context.ellipse(x, y, size, size * between(random, 0.6, 1), between(random, 0, Math.PI), 0, Math.PI * 2);
    context.fill();
    context.strokeStyle = "rgba(120, 78, 20, 0.25)";
    context.lineWidth   = Math.max(1, size * 0.04);
    context.stroke();
};
function paintDirt(context:CanvasRenderingContext2D, random:()=>number, spec:DirtSpec, width:number, height:number):void{
    const area = spec.area ?? fullArea;
    for(let index = 0; index < spec.count; index++){
        const x = (area.x + random() * area.width) * width;
        const y = (area.y + random() * area.height) * height;
        switch(spec.type){
            case "smudge": paintSmudge(context, random, x, y, between(random, 0.06, 0.14) * width);  break;
            case "grime":  paintGrime(context, random, x, y, between(random, 0.015, 0.035) * width); break;
            case "dust":   paintDust(context, random, x, y, between(random, 0.003, 0.008) * width);  break;
            case "lint":   paintLint(context, random, x, y, between(random, 0.02, 0.05) * width);    break;
            case "sticky": paintSticky(context, random, x, y, between(random, 0.08, 0.18) * width);  break;
            case "sand":   paintSand(context, random, x, y, between(random, 0.03, 0.07) * width);    break;
        }
    }
};
function paintSand(context:CanvasRenderingContext2D, random:()=>number, x:number, y:number, size:number):void{
    const grains = Math.round(between(random, 25, 40));
    for(let grain = 0; grain < grains; grain++){
        const angle    = between(random, 0, Math.PI * 2);
        const distance = Math.pow(random(), 1.6) * size;
        const color    = sandColors[Math.floor(random() * sandColors.length)] ?? sandColors[0];
        context.fillStyle = `rgba(${color}, ${between(random, 0.75, 0.95)})`;
        context.beginPath();
        context.arc(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance, between(random, size * 0.04, size * 0.09), 0, Math.PI * 2);
        context.fill();
    }
};

/*--Measuring---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
function countDirtyPixels(context:CanvasRenderingContext2D, width:number, height:number):number{
    const data = context.getImageData(0, 0, width, height).data;
    let count  = 0;
    for(let y = 0; y < height; y += sampleStride){
        for(let x = 0; x < width; x += sampleStride){
            const alpha = data[(y * width + x) * 4 + 3] ?? 0;
            if(alpha > alphaThreshold) count++;
        }
    }
    return count;
};

/*--Dirt Layer--------------------------------------------------------------------------------------------------------------------------------------------------------------------------------*/
export function createDirtLayer(options:DirtLayerOptions):DirtLayer{
    const canvas       = options.canvas;
    const image        = options.image;
    const context      = canvas.getContext("2d");
    const dirtCanvas   = document.createElement("canvas");
    const dirtContext  = dirtCanvas.getContext("2d", {willReadFrequently:true});
    if(!context || !dirtContext) throw new Error(`Canvas unavailable`);
    const scale        = Math.min(1, maxDirtSize / Math.max(image.naturalWidth, image.naturalHeight));
    dirtCanvas.width   = Math.max(1, Math.round(image.naturalWidth * scale));
    dirtCanvas.height  = Math.max(1, Math.round(image.naturalHeight * scale));
    const dirtWidth    = dirtCanvas.width;
    const dirtHeight   = dirtCanvas.height;
    const random       = createRandom(options.seed);

    options.dirt.forEach((spec)=>paintDirt(dirtContext, random, spec, dirtWidth, dirtHeight));
    dirtContext.globalCompositeOperation = "destination-in";
    dirtContext.drawImage(image, 0, 0, dirtWidth, dirtHeight);
    dirtContext.globalCompositeOperation = "source-over";

    const initialDirty = Math.max(1, countDirtyPixels(dirtContext, dirtWidth, dirtHeight));
    let imageRect:NormalizedRect = {x:0, y:0, width:1, height:1};
    let lastPoint:Point | null   = null;
    let pixelRatio               = 1;
    let cleanFraction            = 0;
    let lastMeasure              = 0;

    const render = ():void=>{
        context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
        context.clearRect(0, 0, canvas.width / pixelRatio, canvas.height / pixelRatio);
        context.drawImage(image, imageRect.x, imageRect.y, imageRect.width, imageRect.height);
        context.globalAlpha = options.visibleOpacity;
        context.drawImage(dirtCanvas, imageRect.x, imageRect.y, imageRect.width, imageRect.height);
        context.globalAlpha = 1;
    };
    const resize = ():void=>{
        const bounds  = canvas.getBoundingClientRect();
        const margin  = options.margin;
        pixelRatio    = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width  = Math.round(bounds.width * pixelRatio);
        canvas.height = Math.round(bounds.height * pixelRatio);
        const boxX    = bounds.width * margin.left;
        const boxY    = bounds.height * margin.top;
        const boxW    = bounds.width * (1 - margin.left - margin.right);
        const boxH    = bounds.height * (1 - margin.top - margin.bottom);
        const fit     = Math.min(boxW / image.naturalWidth, boxH / image.naturalHeight);
        const width   = image.naturalWidth * fit;
        const height  = image.naturalHeight * fit;
        imageRect     = {x:boxX + (boxW - width) / 2, y:boxY + (boxH - height) / 2, width:width, height:height};
        render();
    };
    const toNormalized = (point:Point):Point=>{
        const bounds = canvas.getBoundingClientRect();
        return {x:(point.x - bounds.left - imageRect.x) / imageRect.width, y:(point.y - bounds.top - imageRect.y) / imageRect.height};
    };
    const toClient = (point:Point):Point=>{
        const bounds = canvas.getBoundingClientRect();
        return {x:bounds.left + imageRect.x + point.x * imageRect.width, y:bounds.top + imageRect.y + point.y * imageRect.height};
    };
    const measure = (force:boolean):void=>{
        const now = performance.now();
        if(!force && now - lastMeasure < measureInterval) return;
        lastMeasure   = now;
        cleanFraction = Math.min(1, Math.max(0, 1 - countDirtyPixels(dirtContext, dirtWidth, dirtHeight) / initialDirty));
    };
    const eraseAt = (x:number, y:number, strength:number):void=>{
        const radius   = options.brushSize * dirtWidth;
        const gradient = dirtContext.createRadialGradient(x, y, 0, x, y, radius);
        gradient.addColorStop(0, `rgba(0, 0, 0, ${strength})`);
        gradient.addColorStop(1, "rgba(0, 0, 0, 0)");
        dirtContext.globalCompositeOperation = "destination-out";
        dirtContext.fillStyle                = gradient;
        dirtContext.beginPath();
        dirtContext.arc(x, y, radius, 0, Math.PI * 2);
        dirtContext.fill();
        dirtContext.globalCompositeOperation = "source-over";
    };
    const scrubTo = (point:Point, strength:number):void=>{
        const normalized = toNormalized(point);
        const target     = {x:normalized.x * dirtWidth, y:normalized.y * dirtHeight};
        const spacing    = options.brushSize * dirtWidth * 0.35;
        if(lastPoint){
            const deltaX = target.x - lastPoint.x;
            const deltaY = target.y - lastPoint.y;
            const steps  = Math.max(1, Math.ceil(Math.hypot(deltaX, deltaY) / spacing));
            for(let step = 1; step <= steps; step++) eraseAt(lastPoint.x + deltaX * step / steps, lastPoint.y + deltaY * step / steps, strength);
        }else{
            eraseAt(target.x, target.y, strength);
        }
        lastPoint = target;
        measure(false);
        render();
    };
    const endStroke = ():void=>{
        lastPoint = null;
        measure(true);
    };
    const clearAll = ():void=>{
        dirtContext.clearRect(0, 0, dirtWidth, dirtHeight);
        cleanFraction = 1;
        render();
    };
    const isOnPhone = (point:Point):boolean=>{
        const normalized = toNormalized(point);
        return normalized.x >= 0 && normalized.x <= 1 && normalized.y >= 0 && normalized.y <= 1;
    };
    const getDirtiestPoint = ():Point | null=>{
        const data  = dirtContext.getImageData(0, 0, dirtWidth, dirtHeight).data;
        const cellW = dirtWidth / hintGrid;
        const cellH = dirtHeight / hintGrid;
        const cells = new Array<number>(hintGrid * hintGrid).fill(0);
        for(let y = 0; y < dirtHeight; y += sampleStride){
            for(let x = 0; x < dirtWidth; x += sampleStride){
                const alpha = data[(y * dirtWidth + x) * 4 + 3] ?? 0;
                if(alpha <= alphaThreshold) continue;
                const cell  = Math.min(hintGrid - 1, Math.floor(y / cellH)) * hintGrid + Math.min(hintGrid - 1, Math.floor(x / cellW));
                cells[cell] = (cells[cell] ?? 0) + 1;
            }
        }
        const best = cells.reduce((bestIndex, count, index)=>count > (cells[bestIndex] ?? 0) ? index : bestIndex, 0);
        if((cells[best] ?? 0) === 0) return null;
        return toClient({x:((best % hintGrid) + 0.5) / hintGrid, y:(Math.floor(best / hintGrid) + 0.5) / hintGrid});
    };
    const drawMagnifier = (source:Point, lens:Point, radius:number, zoom:number):void=>{
        const bounds = canvas.getBoundingClientRect();
        const lensX  = lens.x - bounds.left;
        const lensY  = lens.y - bounds.top;
        const fromX  = source.x - bounds.left;
        const fromY  = source.y - bounds.top;
        render();
        context.save();
        context.beginPath();
        context.arc(lensX, lensY, radius, 0, Math.PI * 2);
        context.clip();
        context.fillStyle = "#0b1424";
        context.fillRect(lensX - radius, lensY - radius, radius * 2, radius * 2);
        context.translate(lensX, lensY);
        context.scale(zoom, zoom);
        context.translate(-fromX, -fromY);
        context.drawImage(image, imageRect.x, imageRect.y, imageRect.width, imageRect.height);
        context.drawImage(dirtCanvas, imageRect.x, imageRect.y, imageRect.width, imageRect.height);
        context.restore();
    };
    const handleResize = ():void=>resize();
    const destroy = ():void=>{
        window.removeEventListener("resize", handleResize);
        context.setTransform(1, 0, 0, 1, 0, 0);
        context.clearRect(0, 0, canvas.width, canvas.height);
    };

    window.addEventListener("resize", handleResize);
    resize();
    return {
        resize:           resize,
        render:           render,
        scrubTo:          scrubTo,
        endStroke:        endStroke,
        clearAll:         clearAll,
        getCleanFraction: ()=>cleanFraction,
        isOnPhone:        isOnPhone,
        toNormalized:     toNormalized,
        toClient:         toClient,
        getDirtiestPoint: getDirtiestPoint,
        drawMagnifier:    drawMagnifier,
        destroy:          destroy
    };
};