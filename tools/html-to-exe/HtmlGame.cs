// HTML 게임 실행기: exe와 같은 이름의 .html 파일을 자체 전체화면 창에 표시합니다(WebView2).
using System;
using System.Drawing;
using System.IO;
using System.Runtime.InteropServices;
using System.Windows.Forms;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.WinForms;

static class HtmlGame
{
    [DllImport("user32.dll")]
    static extern bool SetProcessDPIAware();

    [STAThread]
    static int Main()
    {
        SetProcessDPIAware();
        string self = Application.ExecutablePath;
        string page = Path.ChangeExtension(self, ".html");
        if (!File.Exists(page)) return Fail("같은 폴더에 HTML 파일이 없습니다:\n" + page);
        try
        {
            Application.EnableVisualStyles();
            Run(page, Path.GetFileNameWithoutExtension(self));
            return 0;
        }
        catch (Exception e)
        {
            return Fail("게임을 열지 못했습니다.\n" + e.Message);
        }
    }

    static void Run(string page, string name)
    {
        var window = new Form();
        window.Text = name;
        window.BackColor = Color.Black;
        window.FormBorderStyle = FormBorderStyle.None;
        window.StartPosition = FormStartPosition.Manual;
        window.Bounds = Screen.PrimaryScreen.Bounds;
        window.Icon = Icon.ExtractAssociatedIcon(Application.ExecutablePath);

        var web = new WebView2();
        web.Dock = DockStyle.Fill;
        web.DefaultBackgroundColor = Color.Black;
        web.CreationProperties = new CoreWebView2CreationProperties();
        web.CreationProperties.UserDataFolder = Path.Combine(
            Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData),
            "PCClubGames", name);
        web.CoreWebView2InitializationCompleted += (sender, e) =>
        {
            if (!e.IsSuccess)
            {
                Fail("WebView2 런타임을 시작하지 못했습니다.\n" + e.InitializationException.Message);
                window.Close();
                return;
            }
            var core = web.CoreWebView2;
            core.Settings.AreDefaultContextMenusEnabled = false;
            core.Settings.AreDevToolsEnabled = false;
            core.Settings.AreBrowserAcceleratorKeysEnabled = false;
            core.Settings.IsStatusBarEnabled = false;
            core.NewWindowRequested += (s, a) => { a.Handled = true; };
            core.WindowCloseRequested += (s, a) => window.Close();
            web.Focus();
        };
        web.Source = new Uri(page);
        window.Controls.Add(web);
        Application.Run(window);
    }

    static int Fail(string message)
    {
        MessageBox.Show(message, "게임 실행 오류");
        return 1;
    }
}
