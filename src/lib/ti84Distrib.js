// Distributions & fonctions numériques TI-83/84.
// DIST_JS est la source UNIQUE : ce code est injecté dans le moteur d'évaluation
// (ti84Math) et évalué une seule fois ici pour les tests statistiques (ti84Tests).

export const DIST_JS = `
  const _erf=(x)=>{const s=x<0?-1:1;x=Math.abs(x);if(x>6)return s;let t=x,sum=x;for(let n=1;n<400;n++){t*=2*x*x/(2*n+1);sum+=t;if(t<1e-17*sum)break;}return s*2/Math.sqrt(Math.PI)*Math.exp(-x*x)*sum;};
  const _lgamma=(x)=>{const g=[76.18009172947146,-86.50532032941677,24.01409824083091,-1.231739572450155,0.1208650973866179e-2,-0.5395239384953e-5];let y=x,tmp=x+5.5;tmp-=(x+0.5)*Math.log(tmp);let ser=1.000000000190015;for(let j=0;j<6;j++){y+=1;ser+=g[j]/y;}return -tmp+Math.log(2.5066282746310005*ser/x);};
  const _betacf=(a,b,x)=>{const MAXIT=300,EPS=3e-14,FP=1e-300;const qab=a+b,qap=a+1,qam=a-1;let c=1,d=1-qab*x/qap;if(Math.abs(d)<FP)d=FP;d=1/d;let h=d;for(let m=1;m<=MAXIT;m++){const m2=2*m;let aa=m*(b-m)*x/((qam+m2)*(a+m2));d=1+aa*d;if(Math.abs(d)<FP)d=FP;c=1+aa/c;if(Math.abs(c)<FP)c=FP;d=1/d;h*=d*c;aa=-(a+m)*(qab+m)*x/((a+m2)*(qap+m2));d=1+aa*d;if(Math.abs(d)<FP)d=FP;c=1+aa/c;if(Math.abs(c)<FP)c=FP;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<EPS)break;}return h;};
  const _betai=(a,b,x)=>{if(x<=0)return 0;if(x>=1)return 1;const bt=Math.exp(_lgamma(a+b)-_lgamma(a)-_lgamma(b)+a*Math.log(x)+b*Math.log(1-x));return x<(a+1)/(a+b+2)?bt*_betacf(a,b,x)/a:1-bt*_betacf(b,a,1-x)/b;};
  const _gammp=(a,x)=>{if(x<0||a<=0)return NaN;if(x===0)return 0;if(x<a+1){let ap=a,sum=1/a,del=sum;for(let n=1;n<600;n++){ap+=1;del*=x/ap;sum+=del;if(Math.abs(del)<Math.abs(sum)*1e-14)break;}return sum*Math.exp(-x+a*Math.log(x)-_lgamma(a));}const FP=1e-300;let b=x+1-a,c=1/FP,d=1/b,h=d;for(let i=1;i<600;i++){const an=-i*(i-a);b+=2;d=an*d+b;if(Math.abs(d)<FP)d=FP;c=b+an/c;if(Math.abs(c)<FP)c=FP;d=1/d;const del=d*c;h*=del;if(Math.abs(del-1)<1e-14)break;}return 1-Math.exp(-x+a*Math.log(x)-_lgamma(a))*h;};
  const _fact=(k)=>{if(k<0||!Number.isFinite(k))return NaN;let f=1;for(let i=2;i<=Math.round(k);i++)f*=i;return f;};
  const _binom=(n,k)=>{if(k<0||k>n)return 0;if(k===0||k===n)return 1;k=Math.min(k,n-k);let c=1;for(let i=0;i<k;i++)c=c*(n-i)/(i+1);return c;};
  const _npdf=(x,m=0,sd=1)=>Math.exp(-((x-m)*(x-m))/(2*sd*sd))/(sd*Math.sqrt(2*Math.PI));
  const _ncdf=(lo,hi,m=0,sd=1)=>0.5*(_erf((hi-m)/(sd*Math.SQRT2))-_erf((lo-m)/(sd*Math.SQRT2)));
  const _invStd=(p)=>{const a=[-3.969683028665376e+01,2.209460984245205e+02,-2.759285104469687e+02,1.383577518672690e+02,-3.066479806614716e+01,2.506628277459239e+00];const b=[-5.447609879822406e+01,1.615858368580409e+02,-1.556989798598866e+02,6.680131188771972e+01,-1.328068155288572e+01];const c=[-7.784894002430293e-03,-3.223964580411365e-01,-2.400758277161838e+00,-2.549732539343734e+00,4.374664141464968e+00,2.938163982698783e+00];const d=[7.784695709041462e-03,3.224671290700398e-01,2.445134137142996e+00,3.754408661907416e+00];const tail=(q)=>(((((c[0]*q+c[1])*q+c[2])*q+c[3])*q+c[4])*q+c[5])/((((d[0]*q+d[1])*q+d[2])*q+d[3])*q+1);if(p<0.02425)return tail(Math.sqrt(-2*Math.log(p)));if(p>1-0.02425)return -tail(Math.sqrt(-2*Math.log(1-p)));const q=p-0.5,r=q*q;return (((((a[0]*r+a[1])*r+a[2])*r+a[3])*r+a[4])*r+a[5])*q/(((((b[0]*r+b[1])*r+b[2])*r+b[3])*r+b[4])*r+1);};
  const _invN=(p,m=0,sd=1)=>m+sd*_invStd(p);
  const _bpdf=(n,p,x)=>_binom(n,x)*Math.pow(p,x)*Math.pow(1-p,n-x);
  const _bcdf=(n,p,a,b)=>{let lo=0,hi=a;if(b!==undefined){lo=a;hi=b;}let s=0;for(let x=Math.max(0,Math.round(lo));x<=Math.min(n,Math.round(hi));x++)s+=_bpdf(n,p,x);return s;};
  const _ppdf=(lm,k)=>Math.exp(-lm)*Math.pow(lm,k)/_fact(Math.round(k));
  const _pcdf=(lm,a,b)=>{let lo=0,hi=a;if(b!==undefined){lo=a;hi=b;}let s=0;for(let k=Math.max(0,Math.round(lo));k<=Math.round(hi);k++)s+=_ppdf(lm,k);return s;};
  const _tcdf=(t,df)=>{const x=df/(df+t*t);const p=0.5*_betai(df/2,0.5,x);return t>=0?1-p:p;};
  const _invT=(p,df)=>{let lo=-80,hi=80;for(let i=0;i<220;i++){const mid=(lo+hi)/2;if(_tcdf(mid,df)<p)lo=mid;else hi=mid;}return (lo+hi)/2;};
  const _chi2cdf=(x,df)=>x<=0?0:_gammp(df/2,x/2);
  const _chi2pdf=(x,df)=>x<=0?0:Math.exp((df/2-1)*Math.log(x)-x/2-(df/2)*Math.log(2)-_lgamma(df/2));
  const _fcdf=(x,d1,d2)=>x<=0?0:_betai(d1/2,d2/2,d1*x/(d1*x+d2));
  const _round=(x,d=0)=>{if(!Number.isFinite(x))return x;const f=Math.pow(10,d);return Math.round(x*f)/f;};
  const _gcd=(a,b)=>{a=Math.abs(Math.round(a));b=Math.abs(Math.round(b));while(b){const t=b;b=a%b;a=t;}return a;};
  const _lcm=(a,b)=>{const g=_gcd(a,b);return g?Math.abs(a*b)/g:NaN;};
  const _nPr=(n,r)=>_fact(n)/_fact(n-r);
  const _nCr=(n,r)=>_binom(n,r);
  const _arr=(l)=>Array.isArray(l)?l:[l];
  const _sum=(l)=>{const a=_arr(l);let s=0;for(const v of a)s+=v;return s;};
  const _prod=(l)=>{const a=_arr(l);let p=1;for(const v of a)p*=v;return p;};
  const _mean=(l)=>{const a=_arr(l);return a.length?_sum(a)/a.length:NaN;};
  const _median=(l)=>{const a=[..._arr(l)].sort((p,q)=>p-q);const m=a.length;if(!m)return NaN;return m%2?a[(m-1)/2]:(a[m/2-1]+a[m/2])/2;};
  const _dim=(l)=>_arr(l).length;
  const _cumSum=(l)=>{const a=_arr(l);let s=0;return a.map((v)=>s+=v);};
`;

// Accès numérique (tests statistiques, intervalles de confiance) — évalué à la demande
let _numerics = null;
function ensure() {
  if (!_numerics) {
    _numerics = new Function(
      `${DIST_JS};return {
        npdf:_npdf, ncdf:_ncdf, invN:_invN, bpdf:_bpdf, bcdf:_bcdf,
        ppdf:_ppdf, pcdf:_pcdf, tcdf:_tcdf, invT:_invT,
        chi2cdf:_chi2cdf, chi2pdf:_chi2pdf, fcdf:_fcdf, fact:_fact
      };`
    )();
  }
  return _numerics;
}

export const dist = {
  get npdf() { return ensure().npdf; },
  get ncdf() { return ensure().ncdf; },
  get invN() { return ensure().invN; },
  get bpdf() { return ensure().bpdf; },
  get bcdf() { return ensure().bcdf; },
  get ppdf() { return ensure().ppdf; },
  get pcdf() { return ensure().pcdf; },
  get tcdf() { return ensure().tcdf; },
  get invT() { return ensure().invT; },
  get chi2cdf() { return ensure().chi2cdf; },
  get chi2pdf() { return ensure().chi2pdf; },
  get fcdf() { return ensure().fcdf; },
  get fact() { return ensure().fact; },
};