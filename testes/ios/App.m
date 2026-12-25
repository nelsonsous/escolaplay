// O WebKit do iOS numa janela, mandado a partir do Mac: vai buscar ordens a localhost:4901 e devolve o resultado. Para a página, cada «js» é um toque.
// Em Objective-C, para não precisar das bibliotecas do Swift, que mudam com a versão do iOS.
#import <UIKit/UIKit.h>
#import <WebKit/WebKit.h>

@interface App : UIResponder <UIApplicationDelegate>
@property(nonatomic, strong) UIWindow *window;
@property(nonatomic, strong) WKWebView *v;
@end

static NSURL *onde(NSString *p) { return [[NSURL URLWithString:@"http://localhost:4901/"] URLByAppendingPathComponent:p]; }

@implementation App
- (BOOL)application:(UIApplication *)a didFinishLaunchingWithOptions:(NSDictionary *)o {
  WKWebViewConfiguration *c = [WKWebViewConfiguration new];
  c.allowsInlineMediaPlayback = YES; // como no Safari; o resto fica como vem: o som só toca depois de um toque
  self.window = [[UIWindow alloc] initWithFrame:UIScreen.mainScreen.bounds];
  UIViewController *vc = [UIViewController new];
  self.v = [[WKWebView alloc] initWithFrame:self.window.bounds configuration:c];
  self.v.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
  [vc.view addSubview:self.v];
  self.window.rootViewController = vc;
  [self.window makeKeyAndVisible];
  [self anda];
  return YES;
}

- (void)anda {
  [[NSURLSession.sharedSession dataTaskWithURL:onde(@"ordem") completionHandler:^(NSData *d, NSURLResponse *q, NSError *e) {
    dispatch_async(dispatch_get_main_queue(), ^{
      id o = d.length ? [NSJSONSerialization JSONObjectWithData:d options:0 error:nil] : nil;
      if (![o isKindOfClass:NSDictionary.class] || !o[@"t"]) {
        dispatch_after(dispatch_time(DISPATCH_TIME_NOW, (o ? 0 : 500) * NSEC_PER_MSEC), dispatch_get_main_queue(), ^{ [self anda]; });
      } else if ([o[@"t"] isEqual:@"vai"]) {
        [self.v loadRequest:[NSURLRequest requestWithURL:[NSURL URLWithString:o[@"u"]]]];
        [self diz:@{} a:o[@"id"]];
      } else {
        [self.v callAsyncJavaScript:o[@"js"] arguments:nil inFrame:nil inContentWorld:WKContentWorld.pageWorld completionHandler:^(id r, NSError *erro) {
          [self diz:erro ? @{@"erro": erro.description} : @{@"v": r ?: NSNull.null} a:o[@"id"]];
        }];
      }
    });
  }] resume];
}

- (void)diz:(NSDictionary *)r a:(NSNumber *)n {
  NSMutableURLRequest *q = [NSMutableURLRequest requestWithURL:onde(@"resposta")];
  q.HTTPMethod = @"POST";
  q.HTTPBody = [NSJSONSerialization dataWithJSONObject:@{@"id": n, @"r": r} options:0 error:nil];
  [[NSURLSession.sharedSession dataTaskWithRequest:q completionHandler:^(NSData *d, NSURLResponse *x, NSError *e) { dispatch_async(dispatch_get_main_queue(), ^{ [self anda]; }); }] resume];
}
@end

int main(int argc, char *argv[]) {
  @autoreleasepool { return UIApplicationMain(argc, argv, nil, @"App"); }
}
