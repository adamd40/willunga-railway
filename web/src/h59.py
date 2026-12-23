from n59 import *
import json
im=cv2.imread(Q%'09280',0)
C=[((1000,160),(275040,6109064)),((765,1345),(274663,6106713)),((735,765),(274556,6107842)),((672,738),(274446,6107893)),((440,790),(274050,6107787))]
M,e=aff(C);print(e.tolist())
J=json.load(open('../site/h/scene.json'));t=np.array(J['track'])[:,:2]+[J['E0'],J['N0']]
crop(im,M,274250,274650,6107560,6107960,4,'hs.jpg',(t,));o=cv2.imread('hs.jpg')
for k,x,y,s,_ in J['trees']:
    X,Y=(x+J['E0']-274250)*4,(6107960-y-J['N0'])*4
    if 0<X<1600 and 0<Y<1600: cv2.circle(o,(int(X),int(Y)),int(8*s)+2,[(0,255,255),(0,200,0),(255,200,0),(255,0,255),(0,140,255),(255,80,80),(200,200,255),(0,255,120)][k],1)
cv2.imwrite('hs2.jpg',o)
d=np.r_[0,np.cumsum(np.hypot(*np.diff(t,axis=0).T))];P=lambda s,o=0:np.array([np.interp(s,d,t[:,i]) for i in (0,1)])
for c in J['cross']+[[J['station']['p'][0],0],[J['station']['p'][1],0]]: print(c,P(c[0]).round())
M2=np.array([[1,0,-22.],[0,1,-4],[0,0,1]])@M
crop(im,M2,274340,274520,6107700,6107940,8,'hs3.jpg',(t,),g=20,cl=1.2)
print(J['bld'],len(J['trees']))
