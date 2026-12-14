// Adapted from Robin in C core/geom.c draw_view_orbit (Apache 2.0).
// Changes: PMX Z-up framing, variable viewport, independent pan, morph mixing.
extern double sin(double),cos(double);
__attribute__((import_module("env"),import_name("pow"))) double pow(double,double);
#define N 73000
static int count;
static float faceHeight,faceDepth,closeDist;
float mesh[N][8],delta[5][N][3],M[16];
__attribute__((export_name("base"))) float* base(){return mesh[0];}
__attribute__((export_name("shapes"))) float* shapes(){return delta[0][0];}
#include "motion.h"
__attribute__((export_name("camera"))) float* camera(double yw,double p,double z,double panx,double pany,double aspect){
 double df=34.3,dc=closeDist;
 double dist=df*pow(dc/df,z),k=(df-dist)/(df-dc);
 double pv[3]={0,faceDepth*k,9.04+(faceHeight-9.04)*k};
 double b[3]={cos(yw)*cos(p),sin(yw)*cos(p),sin(p)},f[3]={-b[0],-b[1],-b[2]};
 double rt[3]={-sin(yw),cos(yw),0},up[3]={rt[1]*f[2],-rt[0]*f[2],rt[0]*f[1]-rt[1]*f[0]};
 if(aspect<.52)dist*=.52/aspect;
 for(int i=0;i<3;i++){
  M[i]=rt[i];M[4+i]=up[i];M[8+i]=b[i];
  M[12+i]=pv[i]+b[i]*dist+rt[i]*panx+up[i]*pany;
 }
 M[15]=1;return M;
}
