import subprocess as S,time,re,os
os.makedirs('out',exist_ok=True)
def adb(*a,b=False): r=S.run(['adb',*a],capture_output=True); return r.stdout if b else r.stdout.decode(errors='replace')+r.stderr.decode(errors='replace')
n=0
def shot(x):
    global n; n+=1; open(f'out/{n:02d}-{x}.png','wb').write(adb('exec-out','screencap','-p',b=True))
def dump():
    for _ in range(4):
        adb('shell','uiautomator','dump','/sdcard/u.xml'); t=adb('shell','cat','/sdcard/u.xml')
        if '<node' in t: return t
        time.sleep(1)
    return ''
def nodes(): 
    for m in re.finditer(r'<node [^>]*?>',dump()):
        s=m[0]; g=lambda k:(re.search(k+r'="([^"]*)"',s) or [0,''])[1]; b=list(map(int,re.findall(r'\d+',g('bounds')))); yield (g('text') or g('content-desc')),b
def tap(q,last=False):
    c=[(t,b) for t,b in nodes() if t.startswith(q)]
    if not c: print('NOT FOUND',q); return False
    t,b=c[-1 if last else 0]; adb('shell','input','tap',str((b[0]+b[2])//2),str((b[1]+b[3])//2)); time.sleep(1.5); return True
def texts(): print([t for t,b in nodes() if t][:14])
print(adb('shell','wm','size','1080x2340'),adb('shell','wm','density','480')); adb('shell','settings','put','system','font_scale','1.0')
print(adb('install','android/build/cv-revision.apk')); P='io.github.phuockhanhle.cvrevision'
def launch(): adb('shell','monkey','-p',P,'-c','android.intent.category.LAUNCHER','1'); time.sleep(8)
adb('logcat','-c'); launch(); shot('home'); texts()
tap('Xác suất và thống kê'); shot('topic'); tap('Bắt đầu'); shot('question'); tap('Không biết'); shot('answer'); texts()
adb('shell','input','keyevent','4'); time.sleep(1.5); shot('back'); texts()
tap('Câu sai'); shot('wrong'); tap('Cài đặt'); shot('settings'); tap('Tối'); shot('dark'); tap('Lưu ra file'); time.sleep(3); shot('save'); tap('SAVE') or tap('Save') ; time.sleep(3); shot('saved'); 
print('files',adb('shell','ls','-la','/sdcard/Download','/sdcard/Documents'))
tap('Theo máy'); adb('shell','am','force-stop',P); print(adb('install','-r','android/build/cv-revision.apk')); launch(); shot('reopened'); texts()
adb('shell','input','swipe','540','1900','540','500'); time.sleep(1)
print(adb('logcat','-d','-s','chromium:*','AndroidRuntime:E','cr_Console:*')[-2500:])
print(adb('shell','run-as',P,'ls')[:200]); print(adb('shell','dumpsys','package','com.google.android.webview')[:0], re.findall(r'versionName=\S+',adb('shell','dumpsys','package','com.google.android.webview'))[:1])
