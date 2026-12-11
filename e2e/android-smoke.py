import argparse, html, json, os, re, subprocess as sp, time, urllib.parse as url, urllib.request as web
from xml.etree import ElementTree as ET
from uuid import uuid4

args = argparse.ArgumentParser(description="Run a signup and field smoke on a local Android development build.")
args.add_argument("--field", action="store_true", help="Also verify encrypted progress draft recovery and save.")
args.add_argument("--already-open", action="store_true", help="Start from the visible Welcome screen.")
args.add_argument("--resume-owner", action="store_true", help="Resume from a new Owner home before site creation.")
options = args.parse_args()
PKG = "com.pooniya.constructionsaathi.development"
DEVICE = os.environ.get("ANDROID_SERIAL", "emulator-5554")
SUFFIX = uuid4().hex[:10]
EMAIL = f'android-{SUFFIX}@example.test'
PASSWORD = f'FieldPass{SUFFIX}'
MAIL = 'http://127.0.0.1:54324'

def adb(*args):
    return sp.run(['adb', '-s', DEVICE, *args], check=True, text=True, capture_output=True).stdout

def screen():
    adb('shell', 'uiautomator', 'dump', '/sdcard/construction-saathi-window.xml')
    return ET.fromstring(adb('shell', 'cat', '/sdcard/construction-saathi-window.xml'))

def find(label, *, button=False, edit=False):
    for _ in range(24):
        try:
            root = screen()
        except (sp.CalledProcessError, ET.ParseError):
            time.sleep(.5)
            continue
        for node in root.iter('node'):
            if label not in [node.get('text'), node.get('content-desc')]:
                continue
            if edit and node.get('class') != 'android.widget.EditText':
                continue
            if button and node.get('clickable') != 'true':
                continue
            return node
        close = next((n for n in root.iter('node') if n.get('content-desc') == 'Close'), None)
        if close is not None:
            x1,y1,x2,y2 = map(int, re.findall(r'\d+', close.get('bounds')))
            adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))
        time.sleep(.3)
    raise RuntimeError(f'Missing {label}, saw: {[n.get("text") for n in screen().iter("node") if n.get("text")]}')

def tap(label, *, button=False, edit=False):
    node = find(label, button=button, edit=edit)
    x1,y1,x2,y2 = map(int, re.findall(r'\d+', node.get('bounds')))
    adb('shell','input','tap',str((x1+x2)//2),str((y1+y2)//2))

def reveal_lower_actions():
    size = adb("shell","wm","size")
    match = re.findall(r"(\d+)x(\d+)", size)
    if not match:
        return
    width,height = map(int, match[-1])
    adb("shell", "input", "swipe", str(width//2), str(int(height*.82)), str(width//2), str(int(height*.35)), "370")

def type_value(label, value):
    tap(label, edit=True)
    adb('shell','input','text',value.replace(' ','%s'))

def link(uri):
    return adb('shell','am','start','-a','android.intent.action.VIEW','-d', "'" + uri.replace("'", "%27") + "'",PKG)

def read_json(address):
    with web.urlopen(address,timeout=8) as response:
        return json.load(response)

def auth_link(email, subject):
    params = url.urlencode({'query':f'to:{email}'})
    for _ in range(20):
        messages = read_json(MAIL+'/api/v1/search?'+params).get('messages') or []
        record = next((item for item in messages if re.search(subject,item['Subject'],re.I)),None)
        if record:
            detail = read_json(MAIL+'/api/v1/message/'+record['ID'])
            match = re.search(r'href="([^"]+/verify\?[^"]+)"', detail.get('HTML',''))
            if not match:
                raise RuntimeError('No verification link.')
            class NoRedirect(web.HTTPRedirectHandler):
                def redirect_request(self,*args,**kwargs):
                    return None
            try:
                web.build_opener(NoRedirect).open(html.unescape(match.group(1)),timeout=8)
            except web.HTTPError as exc:
                if exc.code in (301,302,303,307,308):
                    return exc.headers['location']
                raise
        time.sleep(.6)
    raise RuntimeError('Email did not arrive.')

def launch():
    adb('shell','input','keyevent','KEYCODE_WAKEUP')
    adb('shell','wm','dismiss-keyguard')
    adb('shell','svc','power','stayon','true')
    link('exp+construction-saathi://?__expo_url=http%3A%2F%2F127.0.0.1%3A8081%2F&__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1')

if not options.resume_owner:
    if not options.already_open:
        launch()
        time.sleep(3)
    find('Log in',button=True)
    tap('Create account',button=True)
    type_value('Name','Android Fixture')
    type_value('Email',EMAIL)
    type_value('Password',PASSWORD)
    adb('shell','input','keyevent','4')
    tap('Create account',button=True)
    find('Check your email')
    link(auth_link(EMAIL,r'confirm|verify'))
    find('Create your company')
    type_value('Company name','Android Fixture Company')
    adb('shell','input','keyevent','4')
    tap('Create company',button=True)
    find('Owner Home')
else:
    find('Owner Home')
tap('Add first site',button=True)
type_value('Site name','Emulator Site')
adb('shell','input','keyevent','4')
tap('Save site',button=True)
find('Owner Home')
adb('shell','am','force-stop',PKG)
launch()
find('Owner Home')
if options.field:
    tap('Site progress',button=True)
    tap('Add progress',button=True)
    type_value('What work was completed?','Draft carried after restart')
    adb('shell','input','keyevent','4')
    reveal_lower_actions()
    tap('Save local draft',button=True)
    find('Draft saved on this device.')
    adb('shell','am','force-stop',PKG)
    launch()
    find('Owner Home')
    tap('Site progress',button=True)
    tap('Add progress',button=True)
    find('Draft carried after restart',edit=True)
    reveal_lower_actions()
    tap('Submit',button=True)
    find('Record saved.')
    tap('Back',button=True)
    print('PASS: progress draft recovery after process restart and authorized save.')
tap('Settings',button=True)
find('Settings')
tap('Log out',button=True)
find('Construction Saathi')
print('PASS: Android signup, Mailpit verification deep link, company and first site creation, process restart and logout.')
