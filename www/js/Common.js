///////////////////////////////////////////
// author     : Ben Kietzman
// begin      : 2021-10-12
// copyright  : Ben Kietzman
// email      : ben@kietzman.org
///////////////////////////////////////////
// {{{ Common
class Common
{
  // {{{ constructor()
  constructor(options)
  {
    this.activeMenu = null;
    this.centralMenu = {show: false};
    this.components = {};
    this.debug = false;
    this.footer = {engineer: false};
    this.autoLoads = {};
    this.login = {count: 5, info: false, login: {password: '', title: '', userid: ''}, message: false, rerouteMessage: null, reroutePath: false, rerouteTimeout: false, showForm: false};
    this.logout = {info: false, message: false};
    this.m_auth = {};
    this.m_bLoginRemote = false;
    this.m_events = {};
    this.m_intervals = {};
    this.m_listeners = {};
    this.m_loginTypes = [];
    this.m_messages = [];
    this.m_store = {};
    this.m_strAuthProtocol = null;
    this.m_strLoginTitle = '';
    this.m_strLoginType = '';
    this.m_strRedirectPath = null;
    this.m_nUnique = 0;
    this.m_ws = {};
    this.menu = {left: [], right: []};
    this.radialStatus = {stat: false};
    this.submenu = false;
    this.strMenu = null;
    this.strPrevMenu = null;
    this.strPrevSubMenu = null;
    this.strSubMenu = null;
    if (this.isDefined(options.alias))
    {
      this.alias = options.alias;
    }
    if (this.isDefined(options.application))
    {
      this.application = options.application;
      fetch('/include/common/statistic.php',
      {
        method: 'POST',
        headers:
        {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({'Application': this.application})
      });
    }
    if (this.isDefined(options.id))
    {
      this.id = options.id;
    }
    if (!this.isDefined(this.id))
    {
      this.id = 'app';
    }
    if (this.isDefined(options.junction))
    {
      this.junction = options.junction;
      if (this.isDefined(options.email))
      {
        this.email = options.email;
        if (this.isDefined(options.debug) && options.debug)
        {
          this.debug = options.debug;
        }
      }
    }
    if (this.isDefined(options.loads))
    {
      this.loads(options.loads);
    }
    if (this.isDefined(options.routes))
    {
      if (this.isDefined(options.router))
      {
        this.router = options.router;
      }
      else
      {
        this.router = new Navigo('/', {hash: true, strategy: 'ONE'});
      }
      this.routes(options.routes);
    }
    if (this.isDefined(options.script))
    {
      this.script = options.script;
    }
    else
    {
      this.script = 'include/request.php';
    }
    if (this.isDefined(options.footer))
    {
      this.footer = {...this.footer, ...options.footer};
    }
    if ('Notification' in window)
    {
      Notification.requestPermission((permission) => {});
    }
    if (typeof Handlebars !== 'undefined')
    {
      Handlebars.registerHelper('add', (v1, v2) =>
      {
        return (Number(v1) + Number(v2));
      });
      Handlebars.registerHelper('byteShort', (value, decimalLength, thousandsSep, decimalSep) =>
      {
        return this.formatByteShort(value, decimalLength, thousandsSep, decimalSep);
      });
      Handlebars.registerHelper('capitalize', (v) =>
      {
        return (((typeof v == 'string') && v.length > 0)?v.charAt(0).toUpperCase() + v.substr(1).toLowerCase():v);
      });
      Handlebars.registerHelper('concat', (v1, v2) =>
      {
        return (v1 + v2);
      });
      Handlebars.registerHelper('date', (unTimestamp) =>
      {
        let strDate = null;

        if (unTimestamp)
        {
          let date = new Date(unTimestamp * 1000);
          strDate = date.getFullYear().toString().padStart(4, '0')+'-'+(date.getMonth() + 1).toString().padStart(2, '0')+'-'+date.getDate().toString().padStart(2, '0');
        }

        return strDate;
      });
      Handlebars.registerHelper('datetime', (unTimestamp) =>
      {
        let strDate = null;

        if (unTimestamp)
        {
          let date = new Date(unTimestamp * 1000);
          strDate = date.getFullYear().toString().padStart(4, '0')+'-'+(date.getMonth() + 1).toString().padStart(2, '0')+'-'+date.getDate().toString().padStart(2, '0')+' '+date.getHours().toString().padStart(2, '0')+':'+date.getMinutes().toString().padStart(2, '0')+':'+date.getSeconds().toString().padStart(2, '0');
        }

        return strDate;
      });
      Handlebars.registerHelper('dateyear', (unTimestamp) =>
      {
        let strDate = null;

        if (unTimestamp)
        {
          let date = new Date(unTimestamp * 1000);
          strDate = date.getFullYear().toString().padStart(4, '0');
        }

        return strDate;
      });
      Handlebars.registerHelper('divide', (v1, v2) =>
      {
        return (Number(v1) / Number(v2));
      });
      Handlebars.registerHelper('duration', (CTime) =>
      {
        return this.duration(CTime);
      });
      Handlebars.registerHelper('eachFilter', (a, k, v, options) =>
      {
        let result = '';
        let subks = [];
        if (this.isArray(k))
        {
          for (let i = 0; i < k.length; i++)
          {
            subks.push((this.isObservable(k[i]) || this.isComputed(k[i]))?k[i].v:k[i]);
          }
        }
        else if (this.isObservable(k) || this.isComputed(k))
        {
          subks.push(k.v);
        }
        else
        {
          subks = k.split(',');
        }
        let subv = ((this.isObservable(v) || this.isComputed(v))?v.v:v);
        let escaped = ((this.isDefined(subv) && !this.isNull(subv))?String(subv).replace(/[.*+?^${}()|[\]\\]/g, '\\$&'):'');
        let regex = new RegExp(escaped, 'i');
        if (this.isArray(a) || this.isObject(a))
        {
          let items = ((this.isArray(a))?a:Object.values(a));
          items.forEach((deepv) =>
          {
            let m = false;
            for (let i = 0; !m && i < subks.length; i++)
            {
              let fieldVal = deepv[subks[i]];
              if (this.isDefined(fieldVal) && !this.isNull(fieldVal) && regex.test(String(fieldVal)))
              {
                m = true;
              }
            }
            if (m)
            {
              result += options.fn(deepv);
            }
          });
        }
        return result;
      });
      Handlebars.registerHelper('for', (from, to, incr, options) =>
      {
        let result = '';
        for (let i = from; i <= to; i += incr)
        {
          result += options.fn(i);
        }
        return result;
      });
      Handlebars.registerHelper('getUserEmail', () =>
      {
        return this.getUserEmail();
      });
      Handlebars.registerHelper('getUserFirstName', () =>
      {
        return this.getUserFirstName();
      });
      Handlebars.registerHelper('getUserID', () =>
      {
        return this.getUserID();
      });
      Handlebars.registerHelper('getUserLastName', () =>
      {
        return this.getUserLastName();
      });
      Handlebars.registerHelper('ifCond', (v1, operator, v2, options) =>
      {
        switch (operator)
        {
          case '=='  : return ((v1 == v2)?options.fn(this):options.inverse(this));
          case '===' : return ((v1 === v2)?options.fn(this):options.inverse(this));
          case '!='  : return ((v1 != v2)?options.fn(this):options.inverse(this));
          case '!==' : return ((v1 !== v2)?options.fn(this):options.inverse(this));
          case '<'   : return ((v1 < v2)?options.fn(this):options.inverse(this));
          case '<='  : return ((v1 <= v2)?options.fn(this):options.inverse(this));
          case '>'   : return ((v1 > v2)?options.fn(this):options.inverse(this));
          case '>='  : return ((v1 >= v2)?options.fn(this):options.inverse(this));
          case '&&'  : return ((v1 && v2)?options.fn(this):options.inverse(this));
          case '||'  : return ((v1 || v2)?options.fn(this):options.inverse(this));
          default    : return options.inverse(this);
        }
      });
      Handlebars.registerHelper('indexOf', (data, strIndex) =>
      {
        return data[strIndex];
      });
      Handlebars.registerHelper('isArray', (value, options) =>
      {
        if (!this.isDefined(options))
        {
          options = value;
          value = null;
        }
        if (this.isArray(value))
        {
          return options.fn(this);
        }
        else
        {
          return options.inverse(this);
        }
      });
      Handlebars.registerHelper('isGlobalAdmin', (options) =>
      {
        if (this.isGlobalAdmin())
        {
          return options.fn(this);
        }
        else
        {
          return options.inverse(this);
        }
      });
      Handlebars.registerHelper('isLocalAdmin', (application, options) =>
      {
        if (!this.isDefined(options))
        {
          options = application;
          application = null;
        }
        if (this.isLocalAdmin(application))
        {
          return options.fn(this);
        }
        else
        {
          return options.inverse(this);
        }
      });
      Handlebars.registerHelper('isObject', (value, options) =>
      {
        if (!this.isDefined(options))
        {
          options = value;
          value = null;
        }
        if (this.isObject(value))
        {
          return options.fn(this);
        }
        else
        {
          return options.inverse(this);
        }
      });
      Handlebars.registerHelper('isValid', (application, options) =>
      {
        if (!this.isDefined(options))
        {
          options = application;
          application = null;
        }
        if (this.isValid(application))
        {
          return options.fn(this);
        }
        else
        {
          return options.inverse(this);
        }
      });
      Handlebars.registerHelper('json', (context) =>
      {
        return JSON.stringify(context);
      });
      Handlebars.registerHelper('mod', (v1, v2) =>
      {
        return (Number(v1) % Number(v2));
      });
      Handlebars.registerHelper('multiply', (v1, v2) =>
      {
        return (Number(v1) * Number(v2));
      });
      Handlebars.registerHelper('number', (value, decimalLength, thousandsSep, decimalSep) =>
      {
        return this.formatNumber(value, decimalLength, thousandsSep, decimalSep);
      });
      Handlebars.registerHelper('numberShort', (value, decimalLength, thousandsSep, decimalSep) =>
      {
        return this.formatNumberShort(value, decimalLength, thousandsSep, decimalSep);
      });
      Handlebars.registerHelper('removeSpaces', (v) =>
      {
        return (((typeof v === 'string') && v.length > 0)?v.replace(/ /g, ''):v);
      });
      Handlebars.registerHelper('sub', (str, start, end, options) =>
      {
        if (!this.isDefined(options))
        {
          options = end;
          end = null;
        }
        return ((end != null)?str.substring(start, end):str.substring(start));
      });
      Handlebars.registerHelper('subtract', (v1, v2) =>
      {
        return (Number(v1) - Number(v2));
      });
      Handlebars.registerHelper('telephone', (v) =>
      {
        if (!v)
        {
          return '';
        }
        var value = v.toString().trim().replace(/^\+/, '');
        if (value.match(/[^0-9]/))
        {
          return v;
        }
        var country, city, number;
        switch (value.length)
        {
          case 10: // +1PPP####### -> C (PPP) ###-####
            country = 1;
            city = value.slice(0, 3);
            number = value.slice(3);
            break;
          case 11: // +CPPP####### -> CCC (PP) ###-####
            country = value[0];
            city = value.slice(1, 4);
            number = value.slice(4);
            break;
          case 12: // +CCCPP####### -> CCC (PP) ###-####
            country = value.slice(0, 3);
            city = value.slice(3, 5);
            number = value.slice(5);
            break;
          default:
            return v;
        }
        if (country == 1)
        {
          country = "";
        }
        number = number.slice(0, 3) + '-' + number.slice(3);
        return (country + " (" + city + ") " + number).trim();
      });
      Handlebars.registerHelper('truncate', (strValue, nLength, bDots, options) =>
      {
        let strTruncated = strValue;

        if (!this.isDefined(options))
        {
          if (!this.isDefined(bDots))
          {
            bDots = nLength;
            nLength = 3;
          }
          options = bDots;
          bDots = false;
        }
        if (bDots)
        {
          if (strValue.length > (nLength + 3))
          {
            strTruncated = strValue.substr(0, nLength) + '...';
          }
        }
        else if (strValue.length > nLength)
        {
          strTruncated = strValue.substr(0, nLength);
        }

        return strTruncated;
      });
      Handlebars.registerHelper('urlEncode', encodeURIComponent);
    }
  }
  // }}}
  // {{{ addEventListener()
  addEventListener(controller, ev, func)
  {
    if (!this.isDefined(this.m_listeners[controller]))
    {
      this.m_listeners[controller] = {};
    }
    if (this.isDefined(this.m_listeners[controller][ev]))
    {
      this.removeEventListener(controller, ev);
    }
    document.addEventListener(ev, func);
    this.m_listeners[controller][ev] = func;
  }
  // }}}
  // {{{ addInterval()
  addInterval(controller, name, func, interval)
  {
    if (!this.isDefined(this.m_intervals[controller]))
    {
      this.m_intervals[controller] = {};
    }
    if (this.isDefined(this.m_intervals[controller][name]))
    {
      this.removeInterval(controller, name);
    }
    if (!this.isDefined(this.m_intervals[controller]))
    {
      this.m_intervals[controller] = {};
    }
    this.m_intervals[controller][name] = setInterval(func, interval);
  }
  // }}}
  // {{{ attachEvent()
  attachEvent(strHandle, callback, strKey = null)
  {
    if (strKey)
    {
      if (!this.isDefined(this.m_events[strHandle]))
      {
        this.m_events[strHandle] = {};
      }
      if (this.isDefined(this.m_events[strHandle][strKey]))
      {
        this.detachEvent(strHandle, this.m_events[strHandle][strKey]);
      }
      this.m_events[strHandle][strKey] = callback;
    }
    if (document.addEventListener)
    {
      document.addEventListener(strHandle, callback, false);
    }
    else
    {
      document.attachEvent(strHandle, callback);
    }
  }
  // }}}
  // {{{ auth()
  async auth()
  {
    if (this.m_bJwt)
    {
      if (window.localStorage.getItem('sl_wsJwt'))
      {
        let resAuth = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'secure', Section: 'secure', 'Function': 'auth', wsJwt: window.localStorage.getItem('sl_wsJwt'), Request: {}});
        let errAuth = {};
        if (this.wsResponse(resAuth, errAuth))
        {
          this.m_auth = null;
          this.m_auth = resAuth.Response;
          this.m_bHaveAuth = true;
          this.dispatchEvent('commonAuthReady', null);
          this.dispatchEvent('resetMenu', null);
          if (this.isValid())
          {
            if (!this.m_wsRequestID && !this.m_bConnecting)
            {
              this.m_bConnecting = true;
              let resConnect = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'live', 'Function': 'connect', Request: {}});
              let errConnect = {};
              if (this.wsResponse(resConnect, errConnect))
              {
                this.m_wsRequestID = resConnect.wsRequestID;
                this.m_bConnecting = false;
                this.dispatchEvent('commonWsConnected', null);
              }
            }
          }
          else if (this.m_wsRequestID)
          {
            this.m_bConnecting = true;
            let resDisconnect = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'live', 'Function': 'disconnect', wsRequestID: this.m_wsRequestID, Request: {}});
            this.m_wsRequestID = null;
            this.m_bConnecting = false;
          }
        }
      }
      else
      {
        this.dispatchEvent('commonAuthReady', null);
        this.dispatchEvent('resetMenu', null);
      }
    }
    else
    {
      let resAuth = await this.request('auth', null);
      let errAuth = {};
      if (this.response(resAuth, errAuth))
      {
        this.m_auth = null;
        this.m_auth = resAuth.Response.out;
        this.m_bHaveAuth = true;
        this.dispatchEvent('commonAuthReady', null);
        this.dispatchEvent('resetMenu', null);
      }
    }
  }
  // }}}
  // {{{ base64ToBuffer()
  base64ToBuffer(base64)
  {
    return Uint8Array.from(atob(base64), c => c.charCodeAt(0));
  }
  // }}}
  // {{{ bind()
  bind(id, name)
  {
    if (this.isDefined(id) && !this.isNull(id))
    {
      if (!this.isDefined(name) || this.isNull(name))
      {
        name = id;
      }
      let s = this.getStore(name);
      let container = document.getElementById(id);
      if (this.isObject(s) && container)
      {
        let allModelEls = Array.from(container.querySelectorAll('[c-model]'));
        allModelEls.forEach((e, index) =>
        {
          let modelPath = e.getAttribute('c-model');
          let o = null;
          if (typeof _ !== 'undefined')
          {
            o = _.get(s, modelPath);
            if (!this.isDefined(o))
            {
              o = new Observable();
              _.set(s, modelPath, o);
            }
            else if (!this.isObservable(o) && !this.isComputed(o))
            {
              o = new Observable(o);
              _.set(s, modelPath, o);
            }
          }
          else
          {
            if (!this.isDefined(s[modelPath]))
            {
              s[modelPath] = new Observable();
            }
            o = s[modelPath];
            if (!this.isObservable(o) && !this.isComputed(o))
            {
              o = new Observable(o);
              s[modelPath] = o;
            }
          }
          if (e.getAttribute('id'))
          {
            o.id(e.getAttribute('id'));
          }
          let syncDomFromObservable = () =>
          {
            let formatted = ((e.hasAttribute('c-json'))?JSON.stringify(o.v):o.v);
            if (this.isDefined(e.value))
            {
              if (e.type === 'checkbox')
              {
                let v = o.v;
                allModelEls.forEach((sube) =>
                {
                  if (sube.getAttribute('c-model') === modelPath)
                  {
                    let checked = false;
                    if (this.isArray(v))
                    {
                      checked = v.some((item) => ((e.hasAttribute('c-json'))?JSON.stringify(item):item) == sube.value);
                    }
                    else
                    {
                      checked = (formatted == sube.value);
                    }
                    if (sube.checked !== checked)
                    {
                      sube.checked = checked;
                    }
                  }
                });
              }
              else if (e.type === 'radio')
              {
                allModelEls.forEach((sube) =>
                {
                  if (sube.getAttribute('c-model') === modelPath)
                  {
                    let checked = (sube.value == formatted);
                    if (sube.checked !== checked)
                    {
                      sube.checked = checked;
                    }
                  }
                });
              }
              else if (e.type === 'select-multiple')
              {
                let v = ((this.isArray(o.v))?o.v:[o.v]);
                for (let i = 0; i < e.options.length; i++)
                {
                  let selected = v.some((item) => ((e.hasAttribute('c-json'))?JSON.stringify(item):item) == e.options[i].value);
                  if (e.options[i].selected !== selected)
                  {
                    e.options[i].selected = selected;
                  }
                }
              }
              else if (e.value !== formatted)
              {
                e.value = formatted;
              }
            }
            else if (e.hasAttribute('c-html'))
            {
              e.innerHTML = formatted;
            }
            else
            {
              e.textContent = formatted;
            }
          };
          syncDomFromObservable();
          let subKey = 'bind_' + id + '_' + (e.id || index);
          o.subscribe(subKey, syncDomFromObservable);
          let updateObservableFromDom = () =>
          {
            let changed = false;
            if (e.type === 'checkbox')
            {
              let checkedVals = [];
              allModelEls.forEach((sube) =>
              {
                if (sube.getAttribute('c-model') === modelPath && sube.checked)
                {
                  checkedVals.push(sube.hasAttribute('c-json')?JSON.parse(sube.value):sube.value);
                }
              });
              let v = ((checkedVals.length === 0)?false:((checkedVals.length === 1)?checkedVals[0]:checkedVals));
              changed = (JSON.stringify(o.v) !== JSON.stringify(v));
              if (changed)
              {
                o.v = v;
              }
            }
            else if (e.type === 'radio')
            {
              let v = '';
              allModelEls.forEach((sube) =>
              {
                if (sube.getAttribute('c-model') === modelPath && sube.checked)
                {
                  v = ((sube.hasAttribute('c-json'))?JSON.parse(sube.value):sube.value);
                }
              });
              changed = (JSON.stringify(o.v) !== JSON.stringify(v));
              if (changed)
              {
                o.v = v;
              }
            }
            else if (e.type === 'select-multiple')
            {
              let v = [];
              for (let i = 0; i < e.options.length; i++)
              {
                if (e.options[i].selected)
                {
                  v.push(e.hasAttribute('c-json')?JSON.parse(e.options[i].value):e.options[i].value);
                }
              }
              changed = (JSON.stringify(o.v) !== JSON.stringify(v));
              if (changed)
              {
                o.v = v;
              }
            }
            else
            {
              let v = ((e.hasAttribute('c-json'))?JSON.parse(e.value):e.value);
              changed = (o.v != v);
              if (changed)
              {
                o.v = v;
              }
            }
            return changed;
          };
          e.onchange = (ev) =>
          {
            let changed = updateObservableFromDom();
            if (this.isDefined(o.onchange))
            {
              o.onchange();
            }
            if (e.hasAttribute('c-change'))
            {
              this.invokeStoreHandler(s, e.getAttribute('c-change'), ev);
            }
            if (changed && e.hasAttribute('c-render'))
            {
              this.render(this.id, this.name, this.component);
              if (this.isDefined(o.id) && o.e())
              {
                o.e().focus();
              }
            }
          };
          e.onclick = (ev) =>
          {
            if (this.isDefined(o.onclick))
            {
              o.onclick();
            }
            if (e.hasAttribute('c-click'))
            {
              this.invokeStoreHandler(s, e.getAttribute('c-click'), ev);
            }
          };
          e.onkeydown = (ev) =>
          {
            if (this.isDefined(o.onkeydown))
            {
              o.onkeydown();
            }
            if (e.hasAttribute('c-keydown'))
            {
              this.invokeStoreHandler(s, e.getAttribute('c-keydown'), ev);
            }
          };
          e.onkeyup = (ev) =>
          {
            let v = ((e.hasAttribute('c-json'))?JSON.parse(e.value):e.value);
            let changed = (o.v != v);
            if (changed && (e.type === 'password' || e.type === 'text' || e.type === 'textarea'))
            {
              o.v = v;
            }
            if (this.isDefined(o.onkeyup))
            {
              o.onkeyup();
            }
            if (e.hasAttribute('c-keyup'))
            {
              this.invokeStoreHandler(s, e.getAttribute('c-keyup'), ev);
            }
            if (changed && e.hasAttribute('c-render'))
            {
              this.render(this.id, this.name, this.component);
              if (this.isDefined(o.id) && o.e())
              {
                o.e().focus();
              }
            }
          };
        });
      }
    }
    else if (this.isDefined(this.id) && !this.isNull(this.id))
    {
      this.bind(this.id, this.name);
    }
  }
  // }}}
  // {{{ bufferToBase64()
  bufferToBase64(buffer)
  {
    return btoa(String.fromCharCode(...new Uint8Array(buffer)));
  }
  // }}}
  // {{{ clearMenu()
  clearMenu()
  {
    this.menu = null;
    this.menu = {left: [], right: []};
  }
  // }}}
  // {{{ detachEvent()
  detachEvent(strHandle, callback, strKey = null)
  {
    if (strKey && this.isDefined(this.m_events[strHandle]) && this.isDefined(this.m_events[strHandle][strKey]))
    {
      if (!callback)
      {
        callback = this.m_events[strHandle][strKey];
      }
      delete this.m_events[strHandle][strKey];
      if (Object.keys(this.m_events[strHandle]).length === 0)
      {
        delete this.m_events[strHandle];
      }
    }
    if (callback)
    {
      if (document.removeEventListener)
      {
        document.removeEventListener(strHandle, callback, false);
      }
      else
      {
        document.detachEvent(strHandle, callback);
      }
    }
  }
  // }}}
  // {{{ dispatchEvent()
  dispatchEvent(strHandle, data)
  {
    let eventHandle = new CustomEvent(strHandle, {'detail': data});
    document.dispatchEvent(eventHandle);
  }
  // }}}
  // {{{ duration()
  duration(CTime)
  {
    let strDuration = '';

    if (CTime)
    {
      let CNow = Math.floor(Date.now() / 1000);
      if (CNow > CTime)
      {
        let unDays = 0;
        let unHours = 0;
        let unMinutes = 0;
        let unSeconds = 0;
        unSeconds = CNow - CTime;
        unDays = Math.floor(unSeconds / 86400);
        unSeconds %= 86400;
        unHours = Math.floor(unSeconds / 3600);
        unSeconds %= 3600;
        unMinutes = Math.floor(unSeconds / 60);
        unSeconds %= 60;
        if (unDays > 0)
        {
          strDuration += unDays + "d";
        }
        if (unHours > 0)
        {
          strDuration += unHours + "h";
        }
        if (unMinutes > 0)
        {
          strDuration += unMinutes + "m";
        }
        strDuration += unSeconds + "s";
      }
    }

    return strDuration;
  }
  // }}}
  // {{{ enableJwt()
  enableJwt(bEnable)
  {
    this.m_bJwt = bEnable;
  }
  // }}}
  // {{{ enableJwtInclusion()
  enableJwtInclusion(bEnable)
  {
    this.m_bJwtInclusion = bEnable;
  }
  // }}}
  // {{{ esc()
  esc(v)
  {
    return v.replace(/[\0\x08\x09\x1a\n\r"'\\\%]/g, (char) =>
    {
      switch (char)
      {
        case "\0": return "\\0";
        case "\x08": return "\\b";
        case "\x09": return "\\t";
        case "\x1a": return "\\z";
        case "\n": return "\\n";
        case "\r": return "\\r";
        case "\"":
        case "'":
        case "\\":
        case "%": return "\\"+char;
        default: return char;
      }
    });
  }
  // }}}
  // {{{ existStore()
  existStore(controller)
  {
    let bResult = false;

    if (this.isDefined(this.m_store[controller]))
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ flowRequest()
  flowRequest(strName, strPlan, strFlow, request, nTimeout = 30000)
  {
    let req = {Interface: 'maestro', 'Function': 'flowExec', Request: {Plan: strPlan, Flow: strFlow}};
    if (this.isDefined(request) && !this.isNull(request))
    {
      req.Request.Request = request;
    }
    return this.wsRequest(strName, req, nTimeout);
  }
  // }}}
  // {{{ flowResponse()
  flowResponse(response, error)
  {
    let bResult = false;

    if (this.wsResponse(response, error))
    {
      if (this.isObject(response.Response))
      {
        let res = response.Response;
        Object.entries(response).forEach(([key, value]) =>
        {
          delete response[key];
        });
        Object.entries(res).forEach(([key, value]) =>
        {
          response[key] = value;
        });
        if (this.isDefined(response.Status) && response.Status == 'okay')
        {
          bResult = true;
        }
        else if (this.isObject(error))
        {
          if (this.isDefined(response.Error) && response.Error != '')
          {
            error.message = response.Error;
          }
          else
          {
            error.message = 'Encountered an unknown error.';
          }
        }
      }
      else if (this.isObject(error))
      {
        error.message = 'Failed to receive a Response.';
      }
    }

    return bResult;
  }
  // }}}
  // {{{ formatByteShort()
  formatByteShort(value, decimalLength, thousandsSep, decimalSep)
  {
    let nNumber = Number(value);
    let bNegative = (nNumber < 0);
    let unitIndex = 0;
    let units = ['', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB', 'ZB', 'YB'];

    if (bNegative)
    {
      nNumber *= -1;
    }
    while (nNumber >= 1024 && unitIndex < (units.length - 1))
    {
      nNumber /= 1024;
      unitIndex++;
    }
    nNumber = this.formatNumber(nNumber, decimalLength, thousandsSep, decimalSep);

    return ((bNegative)?'-':'') + nNumber + units[unitIndex];
  }
  // }}}
  // {{{ formatNumber()
  formatNumber(value, decimalLength, thousandsSep, decimalSep)
  {
    if (!this.isDefined(decimalLength) || this.isNull(decimalLength) || this.isObject(decimalLength))
    {
      decimalLength = 2;
    }
    if (!this.isDefined(thousandsSep) || this.isNull(thousandsSep) || this.isObject(thousandsSep))
    {
      thousandsSep = ',';
    }
    let num = Number(value).toFixed(Math.max(0, ~~decimalLength));
    if (decimalSep)
    {
      num = num.replace('.', decimalSep);
    }

    return num.replace(new RegExp('\\d(?=(\\d{3})+' + ((decimalLength > 0)?'\\D':'$') + ')', 'g'), '$&' + thousandsSep);
  }
  // }}}
  // {{{ formatNumberShort()
  formatNumberShort(value, decimalLength, thousandsSep, decimalSep)
  {
    let nNumber = Number(value);
    let bNegative = (nNumber < 0);
    let unitIndex = 0;
    let units = ['', 'K', 'M', 'B', 'T', 'P', 'E', 'Z', 'Y', 'R', 'Q'];
    if (bNegative)
    {
      nNumber *= -1;
    }
    while (nNumber >= 1000 && unitIndex < (units.length - 1))
    {
      nNumber /= 1000;
      unitIndex++;
    }
    nNumber = this.formatNumber(nNumber, decimalLength, thousandsSep, decimalSep);

    return ((bNegative)?'-':'') + nNumber + units[unitIndex];
  }
  // }}}
  // {{{ getCookie()
  getCookie(strName)
  {
    let bFound = false;
    let strValue = '';
    let strSubName = strName+'=';
    let strCookies = decodeURIComponent(document.cookie);
    let cookies = strCookies.split(';');

    for (let i = 0; !bFound && i < cookies.length; i++)
    {
      let strCookie = cookies[i];
      while (strCookie.charAt(0) == ' ')
      {
        strCookie = strCookie.substring(1);
      }
      if (strCookie.indexOf(strSubName) == 0)
      {
        bFound = true;
        strValue = strCookie.substring(strSubName.length, strCookie.length);
      }
    }

    return strValue;
  }
  // }}}
  // {{{ getParam()
  getParam(nav, param)
  {
    let result = null;

    if (this.isObject(nav.data) && this.isDefined(nav.data[param]))
    {
      result = nav.data[param];
    }
    else if (this.isObject(nav.params) && this.isDefined(nav.params[param]))
    {
      result = nav.params[param];
    }

    return result;
  }
  // }}}
  // {{{ getRedirectPath()
  getRedirectPath()
  {
    return this.m_strRedirectPath;
  }
  // }}}
  // {{{ getStore()
  getStore(controller)
  {
    if (!this.isDefined(this.m_store[controller]))
    {
      this.putStore(controller, {});
    }

    return this.m_store[controller];
  }
  // }}}
  // {{{ getUserEmail()
  getUserEmail()
  {
    return this.m_auth.email;
  };
  // }}}
  // {{{ getUserFirstName()
  getUserFirstName()
  {
    return this.m_auth.first_name;
  };
  // }}}
  // {{{ getUserID()
  getUserID()
  {
    return this.m_auth.userid;
  };
  // }}}
  // {{{ getUserLastName()
  getUserLastName()
  {
    return this.m_auth.last_name;
  };
  // }}}
  // {{{ invokeStoreHandler()
  invokeStoreHandler(store, expr, event)
  {
    if (!expr || !this.isObject(store))
    {
      return;
    }
    let match = expr.trim().match(/^([a-zA-Z0-9_$.]+)(?:\((.*)\))?$/);
    if (!match)
    {
      return;
    }
    let path = match[1].split('.');
    let context = store;
    let fn = store;
    for (let i = 0; i < path.length; i++)
    {
      context = fn;
      fn = ((fn)?fn[path[i]]:undefined);
    }
    if (typeof fn === 'function')
    {
      let args = [];
      if (this.isDefined(match[2]) && match[2].trim() !== '')
      {
        args = match[2].split(',').map((arg) =>
        {
          let trimmed = arg.trim();
          if (trimmed === 'event')
          {
            return event;
          }
          if (trimmed === 'true')
          {
            return true;
          }
          if (trimmed === 'false')
          {
            return false;
          }
          if (trimmed === 'null')
          {
            return null;
          }
          if (!isNaN(Number(trimmed)))
          {
            return Number(trimmed);
          }
          return trimmed.replace(/^['"]|['"]$/g, '');
        });
      }
      fn.apply(context, args);
    }
  }
  // }}}
  // {{{ isArray()
  isArray(variable)
  {
    let bResult = false;

    if (typeof variable === 'object' && Array.isArray(variable))
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isComputed()
  isComputed(variable)
  {
    let bResult = false;

    if (this.isObject(variable) && variable instanceof Computed)
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isCookie()
  isCookie(strName)
  {
    let bFound = false;
    let strSubName = strName+'=';
    let strCookies = decodeURIComponent(document.cookie);
    let cookies = strCookies.split(';');

    for (let i = 0; !bFound && i < cookies.length; i++)
    {
      let strCookie = cookies[i];
      while (strCookie.charAt(0) == ' ')
      {
        strCookie = strCookie.substring(1);
      }
      if (strCookie.indexOf(strSubName) == 0)
      {
        bFound = true;
      }
    }

    return bFound;
  }
  // }}}
  // {{{ isDefined()
  isDefined(variable)
  {
    let bResult = false;

    if (typeof variable !== 'undefined')
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isGlobalAdmin()
  isGlobalAdmin()
  {
    let bResult = false;

    if (this.isDefined(this.m_auth) && this.m_auth.admin)
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isLocalAdmin()
  isLocalAdmin(strApplication)
  {
    let bResult = false;

    if (this.isDefined(this.m_auth) && ((this.isDefined(this.m_auth.admin) && this.m_auth.admin) || (strApplication != null && this.isDefined(this.m_auth.apps) && this.isDefined(this.m_auth.apps[strApplication]) && this.m_auth.apps[strApplication])))
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isModalShown()
  isModalShown(id)
  {
    return document.getElementById(id).classList.contains('show');
  }
  // }}}
  // {{{ isNull()
  isNull(variable)
  {
    let bResult = false;

    if (this.isDefined(variable) && variable === null)
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isObject()
  isObject(variable)
  {
    let bResult = false;

    if (typeof variable === 'object' && !Array.isArray(variable) && variable !== null)
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isObservable()
  isObservable(variable)
  {
    let bResult = false;

    if (this.isObject(variable) && variable instanceof Observable)
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ isParam()
  isParam(nav, param)
  {
    return ((this.isObject(nav.data) && this.isDefined(nav.data[param])) || (this.isObject(nav.params) && this.isDefined(nav.params[param])));
  }
  // }}}
  // {{{ isValid()
  isValid(strApplication)
  {
    let bResult = false;

    if (this.isDefined(this.m_auth) && ((this.isDefined(this.m_auth.admin) && this.m_auth.admin) || (strApplication != null && this.isDefined(this.m_auth.apps) && this.isDefined(this.m_auth.apps[strApplication])) || (strApplication == null && this.isDefined(this.m_auth.userid) && this.m_auth.userid != null && this.m_auth.userid.length > 0)))
    {
      bResult = true;
    }

    return bResult;
  }
  // }}}
  // {{{ load()
  async load(id)
  {
    if (this.isDefined(this.autoLoads[id]))
    {
      if (this.isDefined(this.autoLoads[id].controller))
      {
        this.autoLoads[id].controller(id);
      }
      this.render(id, this.autoLoads[id]);
    }
  }
  // }}}
  // {{{ loadModal()
  loadModal(controller, id, show)
  {
    if (controller)
    {
      this.update(controller);
    }
    document.querySelectorAll('div.modal-backdrop').forEach(e =>
    {
      e.parentNode.removeChild(e);
    });
    document.querySelectorAll('body').forEach(e =>
    {
      e.style.overflow = 'auto';
      e.style.paddingRight = '';
    });
    document.querySelectorAll('div.fixed-top').forEach(e =>
    {
      e.style.paddingRight = '';
    });
    let bFirst = true;
    document.querySelectorAll('#'+id).forEach(loadModal =>
    {
      if (bFirst)
      {
        bFirst = false;
      }
      else
      {
        loadModal.remove();
      }
    });
    let modal = new bootstrap.Modal(document.getElementById(id));
    if (show)
    {
      modal.show();
    }
    else
    {
      modal.hide();
    }
  }
  // }}}
  // {{{ loads()
  async loads(data)
  {
    this.autoLoads = null;
    this.autoLoads = {};
    for (let id of Object.keys(data))
    {
      let c = await import(data[id]);
      this.autoLoads[id] = c.default;
      this.load(id);
    }
  }
  // }}}
  // {{{ processLogin()
  async processLogin(passkey)
  {
    this.login.info = 'Processing login...';
    this.login.showForm = false;
    this.render(this.id, 'Login', this.component);
    if (this.m_bJwt)
    {
      let resSecurityModule = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'secure', Section: 'secure', 'Function': 'getSecurityModule', Request: {}});
      if (this.m_strLoginType == '')
      {
        this.m_strLoginType = 'password';
        this.m_strLoginTitle = '';
        this.m_bLoginRemote = false;
        if (this.isDefined(resSecurityModule.Response) && this.isDefined(resSecurityModule.Response.Module) && resSecurityModule.Response.Module != '')
        {
          this.m_strLoginType = resSecurityModule.Response.Module;
          if (this.isDefined(resSecurityModule.Response.Title) && resSecurityModule.Response.Title != '')
          {
            this.m_strLoginTitle = resSecurityModule.Response.Title;
          }
          if (this.isDefined(resSecurityModule.Response.Remote) && resSecurityModule.Response.Remote)
          {
            this.m_bLoginRemote = ((resSecurityModule.Response.Remote == 1)?true:false);
          }
        }
      }
      let modules = {};
      try
      {
        let resModules = await fetch('/include/common_addons/auth/modules.json', {method: 'GET', headers: {'Content-Type': 'application/json'}});
        if (resModules.status === 200)
        {
          modules = await resModules.json();
        }
      }
      catch (e)
      {
      }
      let reqProcess = {Interface: 'secure', Section: 'secure', 'Function': 'process', Request: this.simplify(this.login.login)};
      if (passkey !== null)
      {
        reqProcess.Request.passkey = passkey;
      }
      reqProcess.Request.Type = this.m_strLoginType;
      if (window.localStorage.getItem('sl_uniqueID'))
      {
        reqProcess.Request.UniqueID = window.localStorage.getItem('sl_uniqueID');
      }
      if (this.isDefined(modules[this.m_strLoginType]) && this.isDefined(modules[this.m_strLoginType]['cookie']) && this.isCookie(modules[this.m_strLoginType]['cookie']))
      {
        reqProcess.Request.Data = this.getCookie(modules[this.m_strLoginType]['cookie']);
      }
      let resProcess = await this.wsRequest(this.m_strAuthProtocol, reqProcess);
      let error = {};
      this.login.info = null;
      if (this.wsResponse(resProcess, error))
      {
        if (this.isDefined(resProcess.Error))
        {
          if (this.isDefined(resProcess.Error.Message) && resProcess.Error.Message.length > 0 && resProcess.Error.Message.search('Please provide') == -1)
          {
            this.login.message = resProcess.Error.Message;
          }
          else if (typeof resProcess.Error === 'string' && resProcess.Error.length > 0 && resProcess.Error.search('Please provide') == -1)
          {
            this.login.message = resProcess.Error;
          }
        }
        if (this.isDefined(resProcess.Response.auth))
        {
          this.m_auth = resProcess.Response.auth;
          this.m_bHaveAuth = true;
          if (this.isDefined(resProcess.Response.jwt))
          {
            window.localStorage.setItem('sl_wsJwt', resProcess.Response.jwt);
          }
          if (!this.m_bLoginRemote)
          {
            this.login.showForm = true;
          }
          if (this.isValid())
          {
            this.dispatchEvent('resetMenu', null);
            document.location.href = this.getRedirectPath();
          }
          else
          {
            this.login.info = 'Processing login...';
            let resLogin = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'secure', Section: 'secure', 'Function': 'login', Request: {Type: this.m_strLoginType, Return: document.location.href}});
            let error = {};
            this.login.info = null;
            if (this.wsResponse(resLogin, error))
            {
              if (this.isDefined(resLogin.Response))
              {
                if (this.isDefined(resLogin.Response.UniqueID) && resLogin.Response.UniqueID.length > 0)
                {
                  window.localStorage.setItem('sl_uniqueID', resLogin.Response.UniqueID);
                }
                this.dispatchEvent('resetMenu', null);
                if (this.isDefined(resLogin.Response.Redirect) && resLogin.Response.Redirect.length > 0)
                {
                  this.login.reroutePath = resLogin.Response.Redirect;
                  this.setRerouteTimeout();
                }
              }
            }
            else
            {
              this.login.message = error.message;
            }
            this.render(this.id, 'Login', this.component);
          }
        }
        if (this.isDefined(error.message))
        {
          this.login.message = error.message;
        }
      }
      else
      {
        this.login.message = error.message;
      }
      this.render(this.id, 'Login', this.component);
    }
    else
    {
      this.login.Application = this.application;
      if (this.m_strLoginType != '')
      {
        this.login.LoginType = this.m_strLoginType;
      }
      let resAuthProcessLogin = await this.request('authProcessLogin', this.simplify(this.login.login));
      let errAuthProcessLogin = {};
      this.login.info = null;
      if (this.response(resAuthProcessLogin, errAuthProcessLogin))
      {
        this.m_auth = null;
        this.m_auth = resAuthProcessLogin.data.Response.out;
        this.m_bHaveAuth = true;
        if (!this.m_bLoginRemote)
        {
          this.login.showForm = true;
        }
        if (this.isValid())
        {
          this.dispatchEvent('resetMenu', null);
          document.location.href = this.getRedirectPath();
        }
        else
        {
          let reqAuthLogin = {};
          reqAuthLogin.Application = this.application;
          if (this.m_strLoginType != '')
          {
            reqAuthLogin.LoginType = this.m_strLoginType;
          }
          reqAuthLogin.Redirect = this.getRedirectPath();
          let resAuthLogin = await this.request('authLogin', reqAuthLogin);
          let errAuthLogin = {};
          this.login.info = null;
          if (this.response(resAuthLogin, errAuthLogin))
          {
            if (this.isDefined(resAuthLogin.data.Response.out.Status) && resAuthLogin.data.Response.out.Status == 'okay')
            {
              if (this.isDefined(resAuthLogin.data.Response.out.Redirect) && resAuthLogin.data.Response.out.Redirect.length > 0)
              {
                this.dispatchEvent('resetMenu', null);
                this.login.reroutePath = resAuthLogin.data.Response.out.Redirect;
                this.setRerouteTimeout();
              }
            }
            else if (this.isDefined(resAuthLogin.data.Response.out.Error) && resAuthLogin.data.Response.out.Error.length > 0)
            {
              this.login.message = resAuthLogin.data.Response.out.Error;
            }
            else
            {
              this.login.message = 'Encountered an unknown error.';
            }
          }
          else
          {
            this.login.message = errAuthLogin.message;
          }
          this.render(this.id, 'Login', this.component);
        }
      }
      else
      {
        this.login.message = errAuthProcessLogin.message;
      }
      this.render(this.id, 'Login', this.component);
    }
  }
  // }}}
  // {{{ processLogout()
  async processLogout()
  {
    this.logout.info = 'Processing logout...';
    if (this.isValid())
    {
      if (this.m_bJwt)
      {
        let resSecurityModule = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'secure', Section: 'secure', 'Function': 'getSecurityModule', Request: {}});
        this.logout.info = null;
        if (this.m_strLoginType == '')
        {
          this.m_strLoginType = 'password';
          if (this.isDefined(resSecurityModule.Response) && this.isDefined(resSecurityModule.Response.Module) && resSecurityModule.Response.Module != '')
          {
            this.m_strLoginType = resSecurityModule.Response.Module;
          }
        }
        let resLogout = await this.wsRequest(this.m_strAuthProtocol, {Interface: 'secure', Section: 'secure', 'Function': 'logout', Request: {Type: this.m_strLoginType, Return: this.getRedirectPath()}});
        let errLogout = {};
        this.logout.info = null;
        if (this.wsResponse(resLogout, errLogout))
        {
          this.m_bHaveAuth = false;
          this.m_auth = null;
          this.m_auth = {admin: false, apps: {}};
          window.localStorage.removeItem('sl_wsJwt');
          window.localStorage.removeItem('sl_uniqueID');
          this.dispatchEvent('resetMenu', null);
          if (this.isDefined(resLogout.Response.Redirect) && resLogout.Response.Redirect.length > 0)
          {
            document.location.href = resLogout.Response.Redirect;
          }
        }
        else
        {
          this.logout.message = errLogout.message;
        }
      }
      else
      {
        let reqAuthLogout = {Application: this.getApplication(), Redirect: this.getRedirectPath()};
        if (this.m_strLoginType != '')
        {
          reqAuthLogout.LoginType = this.m_strLoginType;
        }
        let resAuthLogout = await this.request('authLogout', reqAuthLogout);
        let errAuthLogout = {};
        this.logout.info = null;
        if (this.response(resAuthLogout, errAuthLogout))
        {
          if (this.isDefined(resAuthLogout.data.Response.out.Status) && resAuthLogout.data.Response.out.Status == 'okay')
          {
            if (this.isDefined(resAuthLogout.data.Response.out.Redirect) && resAuthLogout.data.Response.out.Redirect.length > 0)
            {
              this.dispatchEvent('resetMenu', null);
              document.location.href = resAuthLogout.data.Response.out.Redirect;
            }
            else
            {
              this.logout.message = 'Redirect not found.';
            }
          }
          else if (this.isDefined(resAuthLogout.data.Response.out.Error) && resAuthLogout.data.Response.out.Error.length > 0)
          {
            this.logout.message = resAuthLogout.data.Response.out.Error;
          }
          else
          {
            this.logout.message = 'Encountered an unknown error.';
          }
        }
        else
        {
          this.logout.message = errAuthLogout.message;
        }
      }
    }
    else
    {
      this.m_bHaveAuth = false;
      this.m_auth = null;
      this.m_auth = {admin: false, apps: {}};
      if (this.m_bJwt)
      {
        window.localStorage.removeItem('sl_wsJwt');
        window.localStorage.removeItem('sl_uniqueID');
      }
      this.dispatchEvent('resetMenu', null);
      document.location.href = this.getRedirectPath();
    }
  }
  // }}}
  // {{{ pushDebugMessage()
  pushDebugMessage(strMessage)
  {
    if (this.isDefined(this.debug) && this.debug)
    {
      let messages = null;
      if (window.localStorage.getItem('sl_debugMessages'))
      {
        messages = JSON.parse(window.localStorage.getItem('sl_debugMessages'));
      }
      else
      {
        messages = [];
      }
      messages.push(strMessage);
      window.localStorage.setItem('sl_debugMessages', JSON.stringify(messages));
    }
  }
  // }}}
  // {{{ pushErrorMessage()
  pushErrorMessage(strMessage)
  {
    this.pushMessage(strMessage, 'Error Message', 'danger');
  }
  // }}}
  // {{{ pushMessage()
  pushMessage(strMessage, strTitle, strClass)
  {
    let date = new Date();
    let message = {};
    if (strClass)
    {
      message.Class = strClass;
    }
    if (strMessage)
    {
      message.Body = strMessage;
    }
    if (strTitle)
    {
      message.Title = strTitle;
    }
    message.Time = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() + ' ' + date.getHours() + ':' + date.getMinutes() + ':' + date.getSeconds();
    this.m_messages.push(message);
    this.m_messages[this.m_messages.length - 1].Index = (this.m_messages.length - 1);
    this.render('messages', this.autoLoads['messages']);
  }
  // }}}
  // {{{ putStore()
  putStore(controller, data)
  {
    if (!this.isDefined(data) || this.isNull(data))
    {
      data = {};
    }
    this.m_store[controller] = data;
  }
  // }}}
  // {{{ removeDebugMessages()
  removeDebugMessages()
  {
    if (window.localStorage.getItem('sl_debugMessages'))
    {
      window.localStorage.removeItem('sl_debugMessages');
    }
  }
  // }}}
  // {{{ removeEventListener()
  removeEventListener(controller, ev)
  {
    if (this.isDefined(this.m_listeners[controller]))
    {
      if (this.isDefined(this.m_listeners[controller][ev]))
      {
        document.removeEventListener(ev, this.m_listeners[controller][ev]);
        delete this.m_listeners[controller][ev];
      }
      if (Object.keys(this.m_listeners[controller]).length === 0)
      {
        delete this.m_listeners[controller];
      }
    }
  }
  // }}}
  // {{{ removeInterval()
  removeInterval(controller, name)
  {
    if (this.isDefined(this.m_intervals[controller]))
    {
      if (this.isDefined(this.m_intervals[controller][name]))
      {
        clearInterval(this.m_intervals[controller][name]);
        delete this.m_intervals[controller][name];
      }
      if (Object.keys(this.m_intervals[controller]).length === 0)
      {
        delete this.m_intervals[controller];
      }
    }
  }
  // }}}
  // {{{ render()
  render(id, name, component)
  {
    if (this.isDefined(id) && !this.isNull(id))
    {
      if ((!this.isDefined(name) || this.isNull(name)) && this.isDefined(this.autoLoads[id]))
      {
        name = this.autoLoads[id];
      }
      if (!this.isDefined(component) || this.isNull(component))
      {
        component = name;
        name = id;
      }
      let container = document.getElementById(id);
      if (container)
      {
        let s = this.getStore(name);
        container.innerHTML = Handlebars.compile(component.template)(s);
        container.querySelectorAll('[autofocus]').forEach((e) => e.focus());
        container.querySelectorAll('[c-change]:not([c-model])').forEach((e) =>
        {
          e.onchange = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-change'), ev);
        });
        container.querySelectorAll('[c-click]:not([c-model])').forEach((e) =>
        {
          e.onclick = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-click'), ev);
        });
        container.querySelectorAll('[c-keydown]:not([c-model])').forEach((e) =>
        {
          e.onkeydown = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-keydown'), ev);
        });
        container.querySelectorAll('[c-keyup]:not([c-model])').forEach((e) =>
        {
          e.onkeyup = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-keyup'), ev);
        });
        this.bind(id, name);
        this.dispatchEvent('render', {id: id, name: name});
      }
    }
    else
    {
      for (let autoId of Object.keys(this.autoLoads))
      {
        this.render(autoId, this.autoLoads[autoId]);
      }
      this.render(this.id, this.name, this.component);
    }
  }
  // }}}
  // {{{ renderPartial()
  renderPartial(id, name, template)
  {
    if (this.isDefined(id) && !this.isNull(id) && this.isDefined(template) && !this.isNull(template))
    {
      if (!this.isDefined(name) || this.isNull(name))
      {
        name = this.name;
      }
      let container = document.getElementById(id);
      if (container)
      {
        let s = this.getStore(name);
        container.innerHTML = Handlebars.compile(template)(s);
        container.querySelectorAll('[autofocus]').forEach((e) => e.focus());
        container.querySelectorAll('[c-change]:not([c-model])').forEach((e) =>
        {
          e.onchange = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-change'), ev);
        });
        container.querySelectorAll('[c-click]:not([c-model])').forEach((e) =>
        {
          e.onclick = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-click'), ev);
        });
        container.querySelectorAll('[c-keydown]:not([c-model])').forEach((e) =>
        {
          e.onkeydown = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-keydown'), ev);
        });
        container.querySelectorAll('[c-keyup]:not([c-model])').forEach((e) =>
        {
          e.onkeyup = (ev) => this.invokeStoreHandler(s, e.getAttribute('c-keyup'), ev);
        });
        this.bind(id, name);
        this.dispatchEvent('renderPartial', {id: id, name: name});
      }
    }
  }
  // }}}
  // {{{ request()
  async request(strFunction, request, callback)
  {
    let result = null;
    let strScript = null;

    if (this.isDefined(this.script))
    {
      strScript = this.script;
    }
    if (request && this.isDefined(request._script))
    {
      strScript = request._script;
      delete request._script;
    }
    if (this.isDefined(strScript))
    {
      let data = {'Function': strFunction};
      if (request != null)
      {
        data.Arguments = request;
      }
      let response = await fetch(strScript, {method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify(data)});
      result = await response.json();
      if (typeof callback === 'function')
      {
        callback(result);
      }
    }

    return result;
  }
  // }}}
  // {{{ resetMenu()
  resetMenu()
  {
    if (this.isValid())
    {
      this.menu.right[this.menu.right.length] = {value: 'Logout as ' + this.getUserFirstName(), href: '/Logout', icon: 'box-arrow-right', active: null};
    }
    else
    {
      this.menu.right[this.menu.right.length] = {value: 'Login', href: '/Login', icon: 'box-arrow-in-right', active: null};
    }
    this.setMenu(this.strMenu, this.strSubMenu);
  }
  // }}}
  // {{{ response()
  response(response, error)
  {
    let bResult = false;

    if (this.isObject(response) && this.isDefined(response.Status) && response.Status == 'okay')
    {
      bResult = true;
    }
    else if (this.isObject(error))
    {
      if (this.isObject(response) && this.isDefined(response.Error) && response.Error != '')
      {
        error.message = response.Error;
      }
      else
      {
        error.message = 'Encountered an unknown error.';
      }
    }

    return bResult;
  }
  // }}}
  // {{{ routes()
  routes(data)
  {
    for (let i = 0; i < data.length; i++)
    {
      if (this.isDefined(data[i].component))
      {
        if (this.isDefined(data[i].name) && this.isDefined(data[i].path))
        {
          this.router.on(data[i].path, async (nav) =>
          {
            let c = null;
            if (this.isDefined(this.name) && this.name != '')
            {
              for (let [strHandle, handlers] of Object.entries(this.m_events))
              {
                if (this.isDefined(handlers[this.name]))
                {
                  document.removeEventListener(strHandle, handlers[this.name], false);
                  delete handlers[this.name];
                  if (Object.keys(handlers).length === 0)
                  {
                    delete this.m_events[strHandle];
                  }
                }
              }
              if (this.isDefined(this.m_listeners[this.name]))
              {
                for (let [ev, func] of Object.entries(this.m_listeners[this.name]))
                {
                  document.removeEventListener(ev, func);
                }
                delete this.m_listeners[this.name];
              }
              if (this.isDefined(this.m_intervals[this.name]))
              {
                for (let [name, handle] of Object.entries(this.m_intervals[this.name]))
                {
                  clearInterval(handle);
                }
                delete this.m_intervals[this.name];
              }
            }
            let path = data[i].path;
            this.name = data[i].name;
            if (this.isDefined(this.components[path]))
            {
              this.component = c = this.components[path];
            }
            else
            {
              let component = await import(data[i].component);
              this.components[path] = this.component = c = component.default;
            }
            if (this.isDefined(c.controller))
            {
              c.controller(this.id, nav);
            }
            this.render(this.id, data[i].name, c);
          });
        }
      }
      else if (this.isDefined(data[i].default))
      {
        this.router.notFound(() => this.router.navigate(data[i].default));
      }
    }
    this.router.resolve();
  }
  // }}}
  // {{{ scope()
  scope(controller, data)
  {
    return this.store(controller, data);
  }
  // }}}
  // {{{ scrollsRestore()
  scrollsRestore(scrolls)
  {
    for (let i = 0; i < scrolls.length; i++)
    {
      let element = document.getElementById(scrolls[i].id);
      if (element)
      {
        element.scrollLeft = scrolls[i].scrollLeft;
        element.scrollTop = scrolls[i].scrollTop;
      }
    }
  }
  // }}}
  // {{{ scrollsSave()
  scrollsSave()
  {
    let root = document.getElementById(this.id) || document;
    let elements = root.querySelectorAll('[id]');
    let scrolls = [];

    for (let i = 0; i < elements.length; i++)
    {
      let el = elements[i];
      if (el.offsetWidth < el.scrollWidth || el.offsetHeight < el.scrollHeight)
      {
        scrolls.push({id: el.id, scrollLeft: el.scrollLeft, scrollTop: el.scrollTop});
      }
    }

    return scrolls;
  }
  // }}}
  // {{{ sendDebugEmail()
  sendDebugEmail()
  {
    if (this.isDefined(this.junction) && this.isDefined(this.email))
    {
      if (window.localStorage.getItem('sl_debugMessages'))
      {
        let messages = JSON.parse(window.localStorage.getItem('sl_debugMessages'));
        let strHtml = '';
        for (let i = 0; i < messages.length; i++)
        {
          strHtml += '<li>' + messages[i] + '</li>';
        }
        if (!this.isNull(strHtml))
        {
          this.sendEmail(this.email, 'Common Debug', '<html><body><ul>'+strHtml+'</ul></body></html>', null);
        }
      }
    }
  }
  // }}}
  // {{{ sendEmail()
  sendEmail(strTo, strSubject, strHtml, strText)
  {
    if (this.isDefined(this.junction))
    {
      let request = {Service: 'email', To: strTo, Subject: strSubject};
      if (!this.isNull(strHtml))
      {
        request.HTML = strHtml;
      }
      if (!this.isNull(strText))
      {
        request.Text = strText;
      }
      this.junction.request([request], true, (response) =>
      {
        let error = {};
        if (!this.junction.response(response, error))
        {
          console.log(response);
        }
      });
    }
  }
  // }}}
  // {{{ setCookie()
  setCookie(strName, strValue)
  {
    let d = new Date();
    d.setTime(d.getTime()+(365*24*60*60*1000));
    let strExpires = 'expires='+d.toUTCString();
    document.cookie = strName+'='+strValue+';'+strExpires+';path=/';
  }
  // }}}
  // {{{ setMenu()
  setMenu(strMenu, strSubMenu)
  {
    let nActiveLeft = -1;
    let menu = this.menu;
    let submenu = this.submenu;
    if (!this.isDefined(strSubMenu))
    {
      strSubMenu = null;
    }
    this.menu = null;
    this.submenu = null;
    this.strPrevMenu = this.strMenu;
    this.strPrevSubMenu = this.strSubMenu;
    this.strMenu = strMenu;
    this.strSubMenu = strSubMenu;
    for (let i = 0; i < menu.left.length; i++)
    {
      if (menu.left[i].value == strMenu)
      {
        nActiveLeft = i;
        menu.left[i].active = 'active';
        this.activeMenu = strMenu;
      }
      else
      {
        menu.left[i].active = null;
      }
    }
    let nActiveRight = -1;
    for (let i = 0; i < menu.right.length; i++)
    {
      if (menu.right[i].value == strMenu)
      {
        nActiveRight = i;
        menu.right[i].active = 'active';
        this.activeMenu = strMenu;
      }
      else
      {
        menu.right[i].active = null;
      }
    }
    if (nActiveLeft >= 0 && menu.left[nActiveLeft].submenu)
    {
      submenu = menu.left[nActiveLeft].submenu;
      for (let i = 0; i < submenu.left.length; i++)
      {
        if (submenu.left[i].value == strSubMenu)
        {
          submenu.left[i].active = 'active';
        }
        else
        {
          submenu.left[i].active = null;
        }
      }
      for (let i = 0; i < submenu.right.length; i++)
      {
        if (submenu.right[i].value == strSubMenu)
        {
          submenu.right[i].active = 'active';
        }
        else
        {
          submenu.right[i].active = null;
        }
      }
    }
    else if (nActiveRight >= 0 && menu.right[nActiveRight].submenu)
    {
      submenu = menu.right[nActiveRight].submenu;
      for (let i = 0; i < submenu.left.length; i++)
      {
        if (submenu.left[i].value == strSubMenu)
        {
          submenu.left[i].active = 'active';
        }
        else
        {
          submenu.left[i].active = null;
        }
      }
      for (let i = 0; i < submenu.right.length; i++)
      {
        if (submenu.right[i].value == strSubMenu)
        {
          submenu.right[i].active = 'active';
        }
        else
        {
          submenu.right[i].active = null;
        }
      }
    }
    else
    {
      submenu = false;
    }
    this.menu = menu;
    this.submenu = submenu;
    this.load('menu');
  }
  // }}}
  // {{{ setRedirectPath()
  setRedirectPath(strPath)
  {
    this.m_strRedirectPath = strPath;
  }
  // }}}
  // {{{ setRerouteTimeout()
  setRerouteTimeout()
  {
    let strMessage = 'Redirecting ';
    if (this.login.count > 0)
    {
      strMessage += 'in ' + this.login.count + ' second';
      if (this.login.count != 1)
      {
        strMessage += 's';
      }
    }
    else
    {
      strMessage += 'now';
    }
    strMessage += '...';
    this.login.rerouteMessage.v = strMessage;
    this.login.rerouteTimeout = setTimeout(() => this.setRerouteTimeoutIter(), 1000);
  }
  // }}}
  // {{{ setRerouteTimeoutIter()
  setRerouteTimeoutIter()
  {
    let strMessage = 'Redirecting ';
    this.login.count--;
    if (this.login.count > 0)
    {
      strMessage += 'in ' + this.login.count + ' second';
      if (this.login.count != 1)
      {
        strMessage += 's';
      }
    }
    else
    {
      strMessage += 'now';
    }
    strMessage += '...';
    this.login.rerouteMessage.v = strMessage;
    if (this.login.count > 0)
    {
      this.login.rerouteTimeout = setTimeout(() => this.setRerouteTimeoutIter(), 1000);
    }
    else
    {
      document.location.href = this.login.reroutePath;
    }
  }
  // }}}
  // {{{ setRequestPath()
  setRequestPath(strPath)
  {
    this.m_strRequestPath = strPath;
  }
  // }}}
  // {{{ setSecureLogin()
  setSecureLogin(bSecureLogin)
  {
    this.m_bSecureLogin = bSecureLogin;
    if (bSecureLogin && document.location.protocol !== 'https:')
    {
      document.location.protocol = 'https:';
    }
  };
  // }}}
  // {{{ setSecurity()
  setSecurity(strLoginType)
  {
    this.m_strLoginType = strLoginType;
  };
  // }}}
  // {{{ simplify()
  simplify(data)
  {
    let simple = null;

    if (this.isObservable(data) || this.isComputed(data))
    {
      simple = this.simplify(data.v);
    }
    else if (this.isArray(data))
    {
      simple = [];
      for (let i = 0; i < data.length; i++)
      {
        simple[i] = this.simplify(data[i]);
      }
    }
    else if (this.isObject(data))
    {
      simple = {};
      for (let key of Object.keys(data))
      {
        simple[key] = this.simplify(data[key]);
      }
    }
    else
    {
      simple = data;
    }

    return simple;
  }
  // }}}
  // {{{ store()
  store(controller, data)
  {
    if (!this.existStore(controller))
    {
      this.putStore(controller, data);
    }

    return this.getStore(controller);
  }
  // }}}
  // {{{ tableSort()
  tableSort(strID, nCol, bNumeric, strDir)
  {
    let tableEl = document.getElementById(strID);
    if (tableEl)
    {
      let tbody = tableEl.getElementsByTagName('tbody')[0];
      if (tbody)
      {
        let rows = Array.from(tbody.getElementsByTagName('tr'));
        if (rows.length >= 2)
        {
          let multipliers = {k: 1e3, m: 1e6, b: 1e9, g: 1e9, t: 1e12};
          let parseCell = (row) =>
          {
            let cell = row.getElementsByTagName('td')[nCol];
            let text = ((cell)?cell.textContent.trim().toLowerCase():'');
            let result = text;
            if (bNumeric)
            {
              text = text.replace(/[$,%]/g, '');
              result = ((text.length > 1)?((multipliers[text[text.length-1]])?Number(text.slice(0, -1))*multipliers[text[text.length-1]]:Number(text)):Number(text));
            }
            return result;
          };
          let compareRows = (dir) => (rowA, rowB) =>
          {
            let result = 0;
            let a = parseCell(rowA);
            let b = parseCell(rowB);
            if (a !== b)
            {
              result = ((dir === 'asc')?((a > b)?1:-1):((a < b)?1:-1));
            }
            return result;
          };
          let initialDir = (strDir || 'asc');
          let sorted = [...rows].sort(compareRows(initialDir));
          let orderChanged = sorted.some((row, idx) => (row !== rows[idx]));
          if (!orderChanged && !strDir && initialDir === 'asc')
          {
            sorted.sort(compareRows('desc'));
          }
          let fragment = document.createDocumentFragment();
          sorted.forEach((row) => fragment.appendChild(row));
          tbody.appendChild(fragment);
        }
      }
    }
  }
  // }}}
  // {{{ unsetRerouteTimeout()
  unsetRerouteTimeout(n)
  {
    if (this.login.rerouteTimeout)
    {
      clearTimeout(this.login.rerouteTimeout);
      this.login.rerouteTimeout = false;
      this.login.rerouteMessage.v = null;
      this.login.reroutePath = false;
    }
  }
  // }}}
  // {{{ update()
  update(name)
  {
    if (this.name == name)
    {
      let scrolls = this.scrollsSave();
      this.render(this.id, this.name, this.component);
      this.scrollsRestore(scrolls);
    }
  }
  // }}}
  // {{{ updatePartial()
  updatePartial(id, name, template)
  {
    if (this.name == name)
    {
      let scrolls = this.scrollsSave();
      this.renderPartial(id, name, template);
      this.scrollsRestore(scrolls);
    }
  }
  // }}}
  // {{{ wsCreate()
  wsCreate(strName, strServer, strPort, bSecure, strProtocol)
  {
    let bResult = false;

    if (this.application.length > 0 && strName.length > 0 && strPort.length > 0 && strProtocol.length > 0 && (bSecure == true || bSecure == false) && strServer.length > 0)
    {
      let date = new Date();
      if (!this.isDefined(this.m_ws[strName]))
      {
        this.m_ws[strName] = {};
      }
      this.m_ws[strName].Application = this.application;
      this.m_ws[strName].Attempts = 1;
      this.m_ws[strName].Connected = false;
      this.m_ws[strName].Port = strPort;
      this.m_ws[strName].Protocol = strProtocol;
      if (this.m_strAuthProtocol == null || strProtocol == 'radial')
      {
        this.m_strAuthProtocol = strProtocol;
      }
      this.m_ws[strName].Secure = bSecure;
      this.m_ws[strName].Server = strServer;
      this.m_ws[strName].ws = new WebSocket(((bSecure)?'wss':'ws')+'://'+strServer+':'+strPort, [strProtocol]);
      // {{{ WebSocket::onopen()
      this.m_ws[strName].ws.onopen = (e) =>
      {
        this.m_ws[strName].Connected = true;
        this.dispatchEvent('commonWsReady', null);
        this.dispatchEvent('commonWsReady_' + this.application, null);
        this.dispatchEvent('commonWsReady_' + this.application + '_' + strName, null);
        this.dispatchEvent('commonWsReady_' + strName, null);
        this.m_ws[strName].Attempts = 1;
        if (this.m_ws[strName].modalInstance != null)
        {
          this.m_ws[strName].modalInstance.close();
          this.m_ws[strName].modalInstance = null;
        }
        this.auth();
      };
      // }}}
      // {{{ WebSocket::onclose()
      this.m_ws[strName].ws.onclose = (e) =>
      {
        let maxInterval = (Math.pow(2, this.m_ws[strName].Attempts) - 1) * 1000;
        console.log(e);
        this.m_bConnecting = false;
        this.m_bSentJwt = false;
        this.m_wsRequestID = null;
        this.dispatchEvent('commonWsClose_' + this.application, e);
        this.dispatchEvent('commonWsClose_' + this.application + '_' + strName, e);
        if (this.m_ws[strName].Connected)
        {
          this.m_ws[strName].Connected = false;
        }
        if (maxInterval > 30 * 1000)
        {
          maxInterval = 30 * 1000;
        }
        setTimeout(() =>
        {
          this.m_ws[strName].Attempts++;
          this.wsCreate(strName, strServer, strPort, bSecure, strProtocol);
        }, (Math.random() * maxInterval));
      };
      // }}}
      // {{{ WebSocket::onerror()
      this.m_ws[strName].ws.onerror = (e) =>
      {
        console.log(e);
        this.dispatchEvent('commonWsError_'+this.application, e);
        this.dispatchEvent('commonWsError_'+this.application+'_'+strName, e);
      };
      // }}}
      // {{{ WebSocket::onmessage()
      this.m_ws[strName].ws.onmessage = (e) =>
      {
        let response = JSON.parse(e.data);
        if (this.m_bJwt && strProtocol == 'radial' && response.Error && response.Error == 'Failed: exp')
        {
          response.Error = 'Session expired.  Please login again.';
          this.m_auth = null;
          this.m_auth = {admin: false, apps: {}};
          this.m_bSentJwt = false;
          window.localStorage.removeItem('sl_wsJwt');
          window.localStorage.removeItem('sl_uniqueID');
          delete response.Error;
          delete response.wsJwt;
          delete response.wsRequestID;
          delete response.Response;
          delete response.Status;
          this.dispatchEvent('commonAuthReady', null);
          this.dispatchEvent('resetMenu', null);
        }
        else if (!this.m_bJwt && strProtocol == 'radial' && this.m_ws[strName].SetRadialCredentials && this.m_ws[strName].SetRadialCredentials.Script && this.m_ws[strName].SetRadialCredentials.Script.length > 0 && this.m_ws[strName].SetRadialCredentials['Function'] && this.m_ws[strName].SetRadialCredentials['Function'].length > 0 && response.Status && response.Status == 'error' && response.Error && (response.Error == 'Your access has been denied.' || response.Error == 'Please provide the User.'))
        {
          if (this.isCookie('PHPSESSID'))
          {
            if (strProtocol == 'radial' && !this.m_bSetRadialCredentials)
            {
              this.m_bSetRadialCredentials = true;
              fetch(this.m_ws[strName].SetRadialCredentials['Script'],
              {
                method: 'POST',
                headers:
                {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({'Function': this.m_ws[strName].SetRadialCredentials['Function']})
              })
              .then(response => response.json())
              .then((response) =>
              {
                this.m_bSetRadialCredentials = false;
              });
            }
            delete response.Error;
            delete response.wsRequestID;
            delete response.Response;
            delete response.Status;
            response.wsSessionID = this.getCookie('PHPSESSID');
            this.m_ws[strName].ws.send(JSON.stringify(response));
          }
          else if (this.isValid())
          {
            alert('Your session has expired.  Please login again.');
            document.location.href = '#/Logout';
          }
        }
        else
        {
          if (this.isDefined(response.wsController))
          {
            this.dispatchEvent(response.wsController, response);
          }
          else
          {
            this.dispatchEvent('commonWsMessage_' + this.application, response);
            this.dispatchEvent('commonWsMessage_' + this.application + '_' + strName, response);
          }
          if (response.wsRequestID && response.wsRequestID == this.m_wsRequestID && response.Action)
          {
            if (response.Action == 'alert')
            {
              if (response.Message)
              {
                alert(response.Message);
              }
            }
            else if (response.Action == 'audio')
            {
              if ('Audio' in window)
              {
                if (response.Media)
                {
                  let audio = new Audio(response.Media);
                  audio.play();
                }
              }
            }
            else if (response.Action == 'location')
            {
              if (response.Location)
              {
                document.location.href = response.Location;
              }
            }
            else if (response.Action == 'message')
            {
              let date = null;
              if (this.isDefined(response.Time) && response.Time != '')
              {
                date = new Date(response.Time * 1000);
              }
              else
              {
                date = new Date();
              }
              response.Time = date.getFullYear() + '-' + (date.getMonth() + 1) + '-' + date.getDate() + ' ' + date.getHours() + ':' + date.getMinutes() + ':' + date.getSeconds();
              this.m_messages.push(response);
              this.m_messages[this.m_messages.length - 1].Index = (this.m_messages.length - 1);
              this.render('messages', this.autoLoads['messages']);
            }
            else if (response.Action == 'notification' && response.Title && response.Body && 'Notification' in window)
            {
              Notification.requestPermission(function (permission)
              {
                let nDuration = 5000;
                if (response.Duration)
                {
                  nDuration = response.Duration * 1000;
                }
                let notification = new Notification(response.Title, {body: response.Body, icon: null, dir: 'auto'});
                setTimeout(() =>
                {
                  notification.close();
                }, nDuration);
              });
            }
          }
        }
        if (response.radialPurpose && response.radialPurpose == 'status')
        {
          this.dispatchEvent('radialPurpose_status', response);
        }
      };
      // }}}
    }

    return bResult;
  }
  // }}}
  // {{{ wsRequest()
  wsRequest(strName, request, nTimeout = 30000)
  {
    return new Promise((resolve, reject) =>
    {
      if (!this.isDefined(this.m_ws[strName]))
      {
        reject(new Error('WebSocket "'+strName+'" is not defined.'));
        return;
      }
      let unHandle = String(this.wsUnique(strName));
      let timer = null;
      let onResponse = (data) =>
      {
        if (timer)
        {
          clearTimeout(timer);
        }
        this.detachEvent(unHandle, onResponse);
        resolve(data.detail);
      };
      if (nTimeout > 0)
      {
        timer = setTimeout(() =>
        {
          this.detachEvent(unHandle, onResponse);
          reject(new Error('WebSocket request timed out after '+nTimeout+'ms.'));
        }, nTimeout);
      }
      this.attachEvent(unHandle, onResponse);
      this.wsSend(strName, unHandle, request);
    });
  }
  // }}}
  // {{{ wsResponse()
  wsResponse(response, error)
  {
    let bResult = false;

    if (this.isObject(response) && this.isDefined(response.Status) && response.Status == 'okay')
    {
      bResult = true;
    }
    else if (this.isObject(error))
    {
      if (this.isObject(response) && this.isDefined(response.Error) && response.Error != '')
      {
        if (response.Error != 'Please provide the wsJwt.')
        {
          error.message = response.Error;
        }
      }
      else
      {
        error.message = 'Encountered an unknown error.';
      }
    }

    return bResult;
  }
  // }}}
  // {{{ wsSend()
  wsSend(strName, strController, request)
  {
    if (this.isDefined(this.m_ws[strName]) && this.isDefined(this.m_ws[strName].Connected) && this.m_ws[strName].Connected)
    {
      request.reqApp = this.application;
      request.wsController = strController;
      if (this.m_bJwt && (this.m_bJwtInclusion || !this.m_bSentJwt))
      {
        if (window.localStorage.getItem('sl_wsJwt'))
        {
          this.m_bSentJwt = true;
          request.wsJwt = window.localStorage.getItem('sl_wsJwt');
        }
      }
      if (this.isDefined(this.m_wsSessionID))
      {
        if (!this.isCookie('PHPSESSID'))
        {
          this.setCookie('PHPSESSID', this.m_wsSessionID);
        }
      }
      else if (this.isCookie('PHPSESSID'))
      {
        this.m_wsSessionID = this.getCookie('PHPSESSID');
      }
      request.wsSessionID = this.m_wsSessionID;
      this.m_ws[strName].ws.send(JSON.stringify(request));
    }
  }
  // }}}
  // {{{ wsSetBridgeCredentials()
  wsSetBridgeCredentials(strName, strScript, strFunction)
  {
    if (!this.isDefined(this.m_ws[strName]))
    {
      this.m_ws[strName] = {};
    }
    this.m_ws[strName].SetBridgeCredentials = {Script: strScript, 'Function': strFunction};
  }
  // }}}
  // {{{ wsSetRadialCredentials()
  wsSetRadialCredentials(strName, strScript, strFunction)
  {
    if (!this.isDefined(this.m_ws[strName]))
    {
      this.m_ws[strName] = {};
    }
    this.m_ws[strName].SetRadialCredentials = {Script: strScript, 'Function': strFunction};
  }
  // }}}
  // {{{ wsUnique()
  wsUnique()
  {
    let nUnique = 0;

    nUnique = this.m_nUnique++;

    return nUnique;
  }
  // }}}
}
// }}}
// {{{ Observable
class Observable
{
  // {{{ constructor()
  constructor(val)
  {
    this.listeners = {};
    this.val = ((typeof val !== 'undefined')?val:'');
  }
  // }}}
  // {{{ e()
  e()
  {
    let r = null;
    if (typeof this.elementId !== 'undefined')
    {
      r = document.getElementById(this.elementId);
    }
    return r;
  }
  // }}}
  // {{{ id()
  id(v)
  {
    this.elementId = v;
  }
  // }}}
  // {{{ notify()
  notify()
  {
    for (let [name, listener] of Object.entries(this.listeners))
    {
      listener(this.val);
    }
  }
  // }}}
  // {{{ subscribe()
  subscribe(name, listener)
  {
    if (typeof this.listeners[name] !== 'undefined')
    {
      delete this.listeners[name];
    }
    this.listeners[name] = listener;
  }
  // }}}
  // {{{ get v()
  get v()
  {
    return this.value;
  }
  // }}}
  // {{{ get value()
  get value()
  {
    return this.val;
  }
  // }}}
  // {{{ set v()
  set v(val)
  {
    this.value = val;
  }
  // }}}
  // {{{ set value()
  set value(val)
  {
    if (this.val !== val)
    {
      this.val = val;
      this.notify();
    }
  }
  // }}}
}
// }}}
// {{{ Computed
class Computed extends Observable
{
  // {{{ constructor()
  constructor(val, deps)
  {
    super(val());
    let listener = () =>
    {
      this.val = val();
      this.notify();
    }
    deps.forEach(dep => dep.subscribe('computed', listener));
  }
  // }}}
  // {{{ e()
  e()
  {
    let r = null;
    if (typeof this.elementId !== 'undefined')
    {
      r = document.getElementById(this.elementId);
    }
    return r;
  }
  // }}}
  // {{{ id()
  id(v)
  {
    this.elementId = v;
  }
  // }}}
  // {{{ get v()
  get v()
  {
    return this.value;
  }
  // }}}
  // {{{ get value()
  get value()
  {
    return this.val;
  }
  // }}}
  // {{{ set v()
  set v(val)
  {
    this.value = val;
  }
  // }}}
  // {{{ set value()
  set value(val)
  {
    throw "Cannot set computed property";
  }
  // }}}
}
// }}}
// {{{ theme - auto mode
window.addEventListener('DOMContentLoaded', (event) =>
{
  let prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  if (prefersDark)
  {
    document.documentElement.setAttribute("data-bs-theme", "dark");
  }
});
// }}}
