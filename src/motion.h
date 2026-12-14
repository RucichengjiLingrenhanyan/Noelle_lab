// Z-up PMX rig. Angles in radians. Parent transforms multiply local rest-pivot rotations.
#define B 700
static int ids[9],group[B],nb;
typedef struct {float r[3][3],t[3];} Transform;
static Transform world[B];
static float rig[B][4],skin[N][8],outv[N][6],rot[B][3];
static unsigned char solved[B];
#define EXPORT(name) __attribute__((export_name(name)))
EXPORT("bones") float* bones(){return rig[0];}
EXPORT("weights") float* weights(){return skin[0];}
static float dot(float *a,float *b){return a[0]*b[0]+a[1]*b[1]+a[2]*b[2];}
static Transform identity={{{1,0,0},{0,1,0},{0,0,1}},{0}};
static Transform *solve(int i){
 if(i<0||i>=nb)return &identity;
 Transform *m=&world[i];
 if(solved[i])return m;
 solved[i]=1;
 Transform *parent=solve((int)rig[i][3]);
 float a=rot[i][0],b=rot[i][1],c=rot[i][2];
 float x=sin(a),X=cos(a),y=sin(b),Y=cos(b),z=sin(c),Z=cos(c);
 float cols[3][3]={{Z*Y,z*Y,-y},{Z*y*x-z*X,z*y*x+Z*X,Y*x},{Z*y*X+z*x,z*y*X-Z*x,Y*X}};
 for(int j=0;j<3;j++){
  for(int k=0;k<3;k++)m->r[j][k]=dot(parent->r[j],cols[k]);
  m->t[j]=parent->t[j]+dot(parent->r[j],rig[i])-dot(m->r[j],rig[i]);
 }
 return m;
}
typedef struct{float x,v;} Spring;
static Spring swing[B],look[4];
static float step(Spring *s,float goal,float omega,float drag,float dt){
 s->v+=(omega*omega*(goal-s->x)-drag*omega*s->v)*dt;
 s->x+=dt*s->v;
 return s->x;
}
static float limit(float x,float a){return x>a?a:x< -a?-a:x;}
static float clock_s,bank;
EXPORT("ids") int *mapping(){return ids;}
EXPORT("group") int *groups(){return group;}
EXPORT("init") void init(int points,int size,float height,float depth,float dist){
 count=points;nb=size;faceHeight=height;faceDepth=depth;closeDist=dist;
}
EXPORT("motion") void motion(float dt,float wave,float bow,float yaw,float pitch,float physics){
 // Fixed simulation ticks and separate fast pupil / slow head tracking.
 bank+=dt;
 while(bank>=1.f/60){
  const float h=1.f/60;bank-=h;clock_s+=h;
  float t=clock_s;
  step(look,limit(yaw,.44),7,1.9,h);
  step(look+1,limit(pitch,.26),7,1.9,h);
  step(look+2,limit(yaw-look[0].x,.17),19,2,h);
  step(look+3,limit(pitch-look[1].x,.115),19,2,h);
  for(int i=0;i<nb;i++){
   if(!group[i])continue;
   int par=(int)rig[i][3],child=par>=0&&par<nb&&group[par]==group[i];
   if(group[i]==1){
    float drive=.034*sin(t*2.7+i*.53)+.035*look[0].v+.04*wave*sin(t*8)+.10*bow;
    if(child)drive=.57*swing[par].x+.24*drive;
    step(swing+i,limit(drive,.22),11,1.08,h);
   }else{
    float wind=.14*sin(t*2.1)+.085*sin(t*3.3+rig[i][0])+.16*bow+.22*wave*sin(t*4);
    step(swing+i,child?.86*swing[par].x+.14*wind:wind,16,1.38,h);
   }
  }
 }
 float t=clock_s;
 for(int i=0;i<nb;i++){solved[i]=0;for(int k=0;k<3;k++)rot[i][k]=0;}
 rot[ids[0]][0]=.32*bow+.016*sin(t*1.9);
 rot[ids[0]][1]=.026*sin(t*1.45);
 rot[ids[1]][0]=.16*bow-.024*sin(t*1.9);
 rot[ids[1]][2]=.035*sin(t*1.23)-wave*.12;
 rot[ids[2]][0]=.13*bow-look[1].x+.023*sin(t*1.83);
 rot[ids[2]][1]=-.11*wave+.035*sin(t*1.45+1);
 rot[ids[2]][2]=look[0].x;
 rot[ids[3]][2]=rot[ids[4]][2]=look[2].x;
 rot[ids[3]][0]=rot[ids[4]][0]=-look[3].x;
 float arms=.57+.018*sin(t*1.9);
 rot[ids[5]][1]=-arms;rot[ids[6]][1]=arms-wave*.59;
 rot[ids[6]][0]=-.28*wave;
 rot[ids[7]][1]=wave*(-2.21+.17*sin(t*8));
 rot[ids[8]][1]=wave*(-.14+.29*sin(t*8+.7));
 rot[ids[5]][0]= -.32*bow;
 rot[ids[6]][0]-=.32*bow;
 for(int i=0;i<nb;i++){
  int par=(int)rig[i][3],child=par>=0&&par<nb&&group[par]==group[i];
  if(group[i]==1){
   rot[i][1]=physics*swing[i].x*(child?.52:1.);
   rot[i][0]=physics*(swing[i].x*.45-.14*bow)*(child?.3:1.);
  }else if(group[i]==2){
   rot[i][1]=physics*limit(swing[i].x,.4)*(child?.043:.13);
   rot[i][0]=rot[i][1]*.42;
  }
 }
 for(int i=0;i<nb;i++)solve(i);
}
EXPORT("deform") float* deform(float blink,float a,float b,float c,float d){
 float w[]={blink,a,b,c,d};
 for(int i=0;i<count;i++){
  float pt[3];
  for(int j=0;j<3;j++){
   pt[j]=mesh[i][j];
   for(int k=0;k<5;k++)pt[j]+=delta[k*count+i][j]*w[k];
   outv[i][j]=outv[i][j+3]=0;
  }
  for(int k=0;k<8;k+=2){
   float weight=skin[i][k+1];if(weight<=0)continue;
   Transform *m=&world[(int)skin[i][k]];
   for(int j=0;j<3;j++){
    outv[i][j]+=weight*(dot(m->r[j],pt)+m->t[j]);
    outv[i][j+3]+=weight*dot(m->r[j],mesh[i]+3);
   }
  }
 }
 return outv[0];
}
