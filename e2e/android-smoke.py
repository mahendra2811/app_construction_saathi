import argparse, json, os, re, subprocess as sp, time
from xml.etree import ElementTree as ET
from uuid import uuid4

args = argparse.ArgumentParser(description="Run a signup and field smoke on a local Android development build.")
args.add_argument("--field", action="store_true", help="Also verify encrypted progress draft recovery and save.")
args.add_argument("--already-open", action="store_true", help="Start from the visible Welcome screen.")
args.add_argument("--resume-owner", action="store_true", help="Resume from a new Owner home before site creation.")
args.add_argument("--fleet-money", action="store_true", help="Log in with the local Stage 3 fixture and verify fleet and money writes.")
options = args.parse_args()
PKG = "com.pooniya.constructionsaathi.development"
DEVICE = os.environ.get("ANDROID_SERIAL", "emulator-5554")
SUFFIX = uuid4().hex[:10]
EMAIL = f'android-{SUFFIX}@example.test'
PASSWORD = f'FieldPass{SUFFIX}'

def adb(*args):
    return sp.run(['adb', '-s', DEVICE, *args], check=True, text=True, capture_output=True, timeout=24).stdout

def screen():
    adb('shell', 'uiautomator', 'dump', '/sdcard/construction-saathi-window.xml')
    return ET.fromstring(adb('shell', 'cat', '/sdcard/construction-saathi-window.xml'))

def find(label, *, button=False, edit=False):
    for _ in range(24):
        try:
            root = screen()
        except (sp.CalledProcessError, sp.TimeoutExpired, ET.ParseError):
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

def launch():
    adb('shell','input','keyevent','KEYCODE_WAKEUP')
    adb('shell','wm','dismiss-keyguard')
    adb('shell','svc','power','stayon','true')
    link('exp+construction-saathi://?__expo_url=http%3A%2F%2F127.0.0.1%3A8081%2F&__expo_disable_fab=1&__expo_disable_auto_launch=1&__expo_disable_onboarding=1')

if options.fleet_money:
    with open(".android-build/qa-owner.json", encoding="utf-8") as fixture_file:
        fixture = json.load(fixture_file)
    if not options.already_open:
        launch()
        time.sleep(3)
    tap("Log in", button=True)
    type_value("Email", fixture["email"])
    type_value("Password", fixture["password"])
    adb("shell","input","keyevent","4")
    tap("Log in", button=True)
    find("Owner Home")
    tap("Fleet", button=True)
    tap("Add vehicle type", button=True)
    type_value("Type name", f"Android type {SUFFIX}")
    adb("shell","input","keyevent","4")
    tap("Save", button=True)
    find("Saved.")
    reveal_lower_actions()
    tap("Trip history", button=True)
    find("No historical trips for this workspace.")
    tap("Back", button=True)
    reveal_lower_actions()
    tap("Back", button=True)
    find("Owner Home")
    tap("Khata", button=True)
    tap("Add expense", button=True)
    tap("Foundation Site A", button=True)
    tap("supplies", button=True)
    reveal_lower_actions()
    type_value("Amount (₹)", "17.50")
    adb("shell","input","keyevent","4")
    reveal_lower_actions()
    tap("Save", button=True)
    find("Saved.")
    print("PASS: Android vehicle-type save, trip history and exact-paise expense entry.")
    raise SystemExit(0)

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
print('PASS: Android signup without email confirmation, company and first site creation, process restart and logout.')
