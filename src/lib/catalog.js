// Furniture catalogue: [width, length, height, clearance in front, default colour], all in mm.
export const CAT={Bed:[1600,2000,500,600,'#7d9bb5'],Wardrobe:[1500,600,2100,700,'#a9825a'],Desk:[1200,600,750,700,'#c2a14d'],
'Side table':[450,450,500,0,'#8fae8b'],Dresser:[900,450,800,600,'#b58484'],Bookshelf:[800,350,1800,500,'#8c7aa9'],
Sofa:[1900,850,800,500,'#5f9ea0'],'TV unit':[1500,400,500,600,'#777f86'],
Chair:[500,500,900,0,'#c48b5c'],'Dining table':[1400,900,750,600,'#9c7653'],'Floor lamp':[350,350,1600,0,'#d9b44a'],Mirror:[600,200,1700,500,'#a9c6cc'],Cabinet:[900,450,900,600,'#8a6a52']};
export const MAT={Default:'',Wood:'#8b5e3c',Veneer:'#b98b5e',Laminate:'#cdbfa8',Marble:'#e7e4df',Glass:'#a9ced6',Fabric:'#8f9e86'};
export const DIR={0:'North',90:'East',180:'South',270:'West'};

let nextId=1;
export const newId=()=>nextId++;
export const setNextId=n=>{nextId=Math.max(nextId,n)};
export const make=(t,x=0,y=0,r=0)=>({id:newId(),t,x,y,r,c:CAT[t][4],k:false,m:'Default',f:'Matte',w:CAT[t][0],d:CAT[t][1],h:CAT[t][2]});
