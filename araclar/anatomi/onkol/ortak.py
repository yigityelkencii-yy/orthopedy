# omuz klasöründeki araçları önkol verisiyle kullan
import sys,pickle; sys.path.insert(0,'../omuz')
import ort
_k=pickle.load(open('z.pkl','rb')); [a.update(b) for a,b in zip((ort.K,ort.S,ort.BN),_k)]
from ort import *
KEM=['humerus-saft','distal-humerus','radius-basi','radius-saft','distal-radius','olekranon','ulna-saft','distal-ulna','skafoid','karpal','metakarp','el-falanks']
