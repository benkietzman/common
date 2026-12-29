// vim: fmr=[[[,]]]
///////////////////////////////////////////
// author     : Ben Kietzman
// begin      : 2024-01-26
// copyright  : Ben Kietzman
// email      : ben@kietzman.org
///////////////////////////////////////////
export default
{
  // [[[ controller()
  controller(id)
  {
    // [[[ prep work
    let c = common;
    let s = c.store('radialChat',
    {
      c: c,
      bInit: false,
      bMain: false,
      blurred: false,
      histories: {},
      history: [],
      menu: false,
      message: null,
      notify: false,
      user: new Observable,
      users: {}
    });
    // ]]]
    // [[[ chat()
    s.chat = async () =>
    {
      if (c.isValid() && s.user.v && s.message.v && s.message.v.trim() !== '')
      {
        let strMessage = s.message.v;
        let message = {Action: 'chat', Message: strMessage, User: c.getUserID(), FirstName: c.getUserFirstName(), LastName: c.getUserLastName()};
        if (!s.histories[s.user.v])
        {
          s.histories[s.user.v] = [];
        }
        s.histories[s.user.v].push({...message, Message: s.convert(strMessage)});
        while (s.histories[s.user.v].length > 50)
        {
          s.histories[s.user.v].shift();
        }
        s.history = s.histories[s.user.v];
        s.message.v = '';
        await c.wsRequest(c.m_strAuthProtocol, {Interface: 'live', 'Function': 'message', Request: {User: s.user.v, Message: message}});
        s.u();
        let elHistory = document.getElementById('common_radial_history');
        if (elHistory)
        {
          elHistory.scrollTop = elHistory.scrollHeight;
        }
        document.getElementById('common_radial_message')?.focus();
      }
    };
    // ]]]
    // [[[ convert()
    s.convert = (m) =>
    {
      let b = false;
      let colorOpen = false;
      let h = '';
      let i = false;
      let u = false;
      let colors = {'00': 'white', '01': 'black', '02': 'blue', '03': 'green', '04': 'red', '05': 'brown', '06': 'magenta', '07': 'orange', '08': 'yellow', '09': 'light-green', '10': 'cyan', '11': 'light-cyan', '12': 'light-blue', '13': 'pink', '14': 'grey', '15': 'light-grey'};

      for (let n = 0; n < m.length; n++)
      {
        switch (m[n])
        {
          case '\u0002':
          {
            if (b)
            {
              b = false;
              h += '</b>';
            }
            else
            {
              b = true;
              h += '<b>';
            }
            break;
          }
          case '\u0003':
          {
            const fgCode = m.substr((n + 1), 2);
            if ((n + 2) < m.length && colors[fgCode])
            {
              if (colorOpen)
              {
                h += '</span>';
              }
              h += '<span style="color:' + colors[fgCode] + ';';
              const bgCode = m.substr((n + 4), 2);
              if ((n + 5) < m.length && m[n + 3] == ',' && colors[bgCode])
              {
                h += ' background:' + colors[bgCode] + ';';
                n += 3;
              }
              h += ' border-radius: 10px; border-style:solid; border-width:0px;">';
              colorOpen = true;
              n += 2;
            }
            else if (colorOpen)
            {
              h += '</span>';
              colorOpen = false;
            }
            break;
          }
          case '\u001D':
          {
            if (i)
            {
              i = false;
              h += '</i>';
            }
            else
            {
              i = true;
              h += '<i>';
            }
            break;
          }
          case '\u001F':
          {
            if (u)
            {
              u = false;
              h += '</u>';
            }
            else
            {
              u = true;
              h += '<u>';
            }
            break;
          }
          default:
          {
            h += m[n];
          }
        }
      }
      if (colorOpen)
      {
        h += '</span>';
      }
      if (u)
      {
        h += '</u>';
      }
      if (i)
      {
        h += '</i>';
      }
      if (b)
      {
        h += '</b>';
      }
      let doc = new DOMParser().parseFromString(h, 'text/html');
      let blockedTags = ['script', 'iframe', 'object', 'embed', 'form', 'style', 'meta', 'link'];
      doc.body.querySelectorAll('*').forEach((el) =>
      {
        let tag = el.tagName.toLowerCase();
        if (blockedTags.includes(tag))
        {
          el.remove();
          return;
        }
        for (let attr of Array.from(el.attributes))
        {
          let name = attr.name.toLowerCase();
          let val = attr.value.trim().toLowerCase();
          if (name.startsWith('on') || val.startsWith('javascript:'))
          {
            el.removeAttribute(attr.name);
          }
        }
      });

      return doc.body.innerHTML;
    };
    // ]]]
    // [[[ enter()
    s.enter = (ev) =>
    {
      if (ev && ev.key === 'Enter')
      {
        s.chat();
      }
    };
    // ]]]
    // [[[ hist()
    s.hist = () =>
    {
      s.notify = false;
      if (!s.histories[s.user.v])
      {
        s.histories[s.user.v] = [];
      }
      s.history = s.histories[s.user.v];
      if (s.users[s.user.v])
      {
        s.users[s.user.v].unread = 0;
      }
      s.u();
      if (s.menu)
      {
        let elHistory = document.getElementById('common_radial_history');
        if (elHistory)
        {
          elHistory.scrollTop = elHistory.scrollHeight;
        }
        document.getElementById('common_radial_message')?.focus();
      }
    };
    // ]]]
    // [[[ init()
    s.init = async () =>
    {
      if (!s.bInit)
      {
        s.bInit = true;
        c.attachEvent('commonWsMessage_'+c.application, (data) =>
        {
          if (c.isDefined(data.detail) && c.isDefined(data.detail.Action) && c.isDefined(data.detail.User))
          {
            // [[[ chat
            if (data.detail.Action == 'chat' && c.isDefined(data.detail.Message))
            {
              let bFound = false;
              if (!s.menu)
              {
                s.notify = true;
              }
              if (!s.users[data.detail.User])
              {
                s.users[data.detail.User] = {icon: '&#x0001F4A1;', sessions: [], unread: 0};
              }
              s.users[data.detail.User].connected = true;
              if (c.isDefined(s.users[data.detail.User].FirstName))
              {
                data.detail.FirstName = s.users[data.detail.User].FirstName;
              }
              if (c.isDefined(s.users[data.detail.User].LastName))
              {
                data.detail.LastName = s.users[data.detail.User].LastName;
              }
              if (c.isDefined(data.detail.FirstName))
              {
                s.users[data.detail.User].FirstName = data.detail.FirstName;
              }
              if (c.isDefined(data.detail.LastName))
              {
                s.users[data.detail.User].LastName = data.detail.LastName;
              }
              s.sort();
              for (let i = 0; !bFound && i < s.users[data.detail.User].sessions.length; i++)
              {
                if (s.users[data.detail.User].sessions[i] == data.detail.wsRequestID)
                {
                  bFound = true;
                }
              }
              if (!bFound)
              {
                s.users[data.detail.User].sessions.push(data.detail.wsRequestID);
              }
              if (s.user.v != data.detail.User)
              {
                s.notify = true;
                s.users[data.detail.User].unread++;
              }
              if (!s.histories[data.detail.User])
              {
                s.histories[data.detail.User] = [];
              }
              let strMessage = String(data.detail.Message);
              data.detail.Message = s.convert(data.detail.Message);
              s.histories[data.detail.User].push(data.detail);
              while (s.histories[data.detail.User].length > 50)
              {
                s.histories[data.detail.User].shift();
              }
              s.u();
              if (s.menu)
              {
                let elHistory = document.getElementById('common_radial_history');
                if (elHistory)
                {
                  elHistory.scrollTop = elHistory.scrollHeight;
                }
                document.getElementById('common_radial_message')?.focus();
              }
              if (s.blurred && 'Notification' in window)
              {
                let strBody = strMessage.replace(/\u0003\d{1,2}(?:,\d{1,2})?|[\u0002\u0003\u001D\u001F]/g, '');
                Notification.requestPermission((permission) =>
                {
                  if (permission === 'granted')
                  {
                    let strTitle = 'Radial Chat - ';
                    if (c.isDefined(data.detail.LastName))
                    {
                      strTitle += data.detail.LastName + ', ';
                    }
                    if (c.isDefined(data.detail.FirstName))
                    {
                      strTitle += data.detail.FirstName;
                    }
                    strTitle += ' (' + data.detail.User + ')';
                    let notification = new Notification(strTitle, {body: strBody, dir: 'auto'});
                    setTimeout(() =>
                    {
                      notification.close();
                    }, 5000);
                  }
                });
              }
            }
            // ]]]
            // [[[ connect
            else if (data.detail.Action == 'connect')
            {
              if (c.getUserID() != data.detail.User)
              {
                if (!s.users[data.detail.User])
                {
                  s.users[data.detail.User] = {icon: '&#x0001F4A1;', sessions: [], unread: 0};
                }
                s.users[data.detail.User].connected = true;
                if (c.isDefined(data.detail.FirstName))
                {
                  s.users[data.detail.User].FirstName = data.detail.FirstName;
                }
                if (c.isDefined(data.detail.LastName))
                {
                  s.users[data.detail.User].LastName = data.detail.LastName;
                }
                s.sort();
                s.users[data.detail.User].sessions.push(data.detail.wsRequestID);
                s.u();
              }
            }
            // ]]]
            // [[[ disconnect
            else if (data.detail.Action == 'disconnect')
            {
              if (c.getUserID() != data.detail.User && s.users[data.detail.User])
              {
                let sessions = [];
                for (let i = 0; i < s.users[data.detail.User].sessions.length; i++)
                {
                  if (s.users[data.detail.User].sessions[i] != data.detail.wsRequestID)
                  {
                    sessions.push(s.users[data.detail.User].sessions[i]);
                  }
                }
                s.users[data.detail.User].sessions = sessions;
                if (sessions.length == 0)
                {
                  s.users[data.detail.User].connected = false;
                }
                s.u();
                if (s.menu)
                {
                  let elHistory = document.getElementById('common_radial_history');
                  if (elHistory)
                  {
                    elHistory.scrollTop = elHistory.scrollHeight;
                  }
                  document.getElementById('common_radial_message')?.focus();
                }
              }
            }
            // ]]]
          }
        });
      }
      s.users = null;
      s.users = {'radial_bot': {connected: true, FirstName: 'Radial', icon: '&#x0001F916;', sessions: [], unread: 0}};
      let response = await c.wsRequest(c.m_strAuthProtocol, {Interface: 'live', 'Function': 'list', Request: {Scope: 'all'}});
      let error = {};
      if (c.wsResponse(response, error) && c.isDefined(response.Response))
      {
        for (let [strSession, data] of Object.entries(response.Response))
        {
          if (c.isDefined(data.User) && c.getUserID() != data.User)
          {
            if (!s.users[data.User])
            {
              s.users[data.User] = {connected: true, FirstName: data.FirstName, LastName: data.LastName, icon: '&#x0001F4A1;', sessions: [], unread: 0};
            }
            s.users[data.User].sessions.push(data.wsRequestID);
          }
        }
        s.sort();
        s.u();
      }
      s.user.v = 'radial_bot';
      s.hist();
    };
    // ]]]
    // [[[ isNumeric()
    s.isNumeric = (v) =>
    {
      let b = true;

      for (let i = 0; b && i < v.length; i++)
      {
        if (v[i] < '0' || v[i] > '9')
        {
          b = false;
        }
      }

      return b;
    };
    // ]]]
    // [[[ resize()
    s.resize = () =>
    {
      if (s.menu)
      {
        let elHistory = document.getElementById('common_radial_history');
        if (elHistory)
        {
          let maxWidth = Math.min(document.documentElement.clientWidth - 80, 800);
          let maxHeight = document.documentElement.clientHeight - 240;
          elHistory.style.minWidth = Math.min(maxWidth, 500) + 'px';
          elHistory.style.maxWidth = maxWidth + 'px';
          elHistory.style.minHeight = Math.min(maxHeight, 300) + 'px';
          elHistory.style.maxHeight = maxHeight + 'px';
          elHistory.scrollTop = elHistory.scrollHeight;
        }
        document.getElementById('common_radial_message')?.focus();
      }
    };
    // ]]]
    // [[[ slide()
    s.slide = () =>
    {
      s.menu = !s.menu;
      if (s.menu)
      {
        s.notify = false;
      }
      s.u();
    };
    // ]]]
    // [[[ sort()
    s.sort = () =>
    {
      for (let key of Object.keys(s.users))
      {
        s.users[key].display = '';
        if (c.isDefined(s.users[key].LastName))
        {
          s.users[key].display = s.users[key].LastName + ', ';
        }
        if (c.isDefined(s.users[key].FirstName))
        {
          s.users[key].display += s.users[key].FirstName + ' ';
        }
        s.users[key].display += '(' + key + ')';
      }
      var arr = [];
      for (let key in s.users)
      {
        let obj = {};
        obj[key] = s.users[key];
        obj[key].User = key;
        obj.tempSortName = s.users[key].display.toLowerCase();
        arr.push(obj);
      }
      arr.sort((a, b) =>
      {
        let at = a.tempSortName, bt = b.tempSortName;
        return ((at > bt)?1:((at < bt)?-1:0));
      });
      let result = [];
      for (let i = 0, l = arr.length; i < l; i++)
      {
        let id = null;
        let obj = arr[i];
        delete obj.tempSortName;
        for (let key in obj)
        {
          if (obj.hasOwnProperty(key))
          {
            id = key;
          }
        }
        let item = obj[id];
        result.push(item);
      }
      s.users = null;
      s.users = {};
      for (let i = 0; i < result.length; i++)
      {
        s.users[result[i].User] = result[i];
      }
    };
    // ]]]
    // [[[ u()
    s.u = () =>
    {
      c.render(id, this);
      s.resize();
    };
    // ]]]
    // [[[ main
    c.attachEvent('commonWsConnected', (data) =>
    {
      s.init();
    }, 'radialChat');
    if (!s.bMain)
    {
      s.bMain = true;
      window.addEventListener('resize', () =>
      {
        s.resize();
      });
      window.addEventListener('blur', () =>
      {
        s.blurred = true;
      });
      window.addEventListener('focus', () =>
      {
        s.blurred = false;
      });
    }
    // ]]]
  },
  // ]]]
  // [[[ template
  template: `
    {{#isValid}}
    <div style="position: relative; z-index: 1000;">
      <div id="radial-slide-panel" class="bg-{{#if @root.notify}}warning{{else}}primary{{/if}}" style="position: fixed; top: 120px; right: 0px; border-style: solid; border-width: 1px; border-color: black; border-radius: 0px 0px 0px 10px;">
        <button id="radial-slide-opener" class="btn btn-sm btn-{{#if @root.notify}}warning{{else}}primary{{/if}} float-start" c-click="slide()" style="width: 33px; height: 33px; font-size: 18px; font-weight: bold; margin: 0px 0px 0px -33px; border-style: solid; border-width: 1px; border-color: black; border-radius: 10px 0px 0px 10px; vertical-align: top;" title="chat"><i class="bi bi-chat"></i></button>
        {{#if @root.menu}}
        <div id="radial-slide-content" style="padding: 10px;">
          <select class="form-select form-select-sm bg-primary-subtle border border-primary-subtle" c-model="user" c-change="hist()" style="font-family: monospace, monospace; margin-bottom: 10px;">
            {{#each @root.users}}
            <option value="{{@key}}"{{#if unread}} class="bg-warning"{{/if}}>{{#if connected}}{{{icon}}}{{else}}&nbsp;{{/if}}&nbsp;{{#if LastName}}{{LastName}}, {{/if}}{{FirstName}} ({{@key}}){{#if unread}} [{{unread}}]{{/if}}</option>
            {{/each}}
          </select>
          <div class="card border border-primary-subtle">
            <div class="card-body bg-primary-subtle table-responsive" id="common_radial_history" style="padding: 0px;">
              <table class="table table-condensed table-striped" style="margin: 0px;">
                {{#each @root.history}}
                <tr>
                  <td style="background: inherit;"><pre style="background: inherit; color: inherit; margin: 0px; white-space: pre-wrap;">{{#if FirstName}}{{FirstName}}{{else}}{{User}}{{/if}}</pre></td>
                  <td style="background: inherit;"><pre style="background: inherit; color: inherit; margin: 0px; white-space: pre-wrap;">{{{Message}}}</pre></td>
                </tr>
                {{/each}}
              </table>
            </div>
          </div>
          <input type="text" class="form-control form-control-sm bg-primary-subtle border border-primary-subtle" id="common_radial_message" c-model="message" c-keyup="enter(event)" placeholder="Type message and hit enter..." style="font-family: monospace, monospace; margin-top: 10px;">
        </div>
        {{/if}}
      </div>
    </div>
    {{/isValid}}
  `
  // ]]] 
}
