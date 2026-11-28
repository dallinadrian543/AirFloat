//
//  SupportViewController.m
//  AirFloat
//
//  Copyright (c) 2013, Kristian Trenskow All rights reserved.
//
//  Redistribution and use in source and binary forms, with or
//  without modification, are permitted provided that the following
//  conditions are met:
//
//  Redistributions of source code must retain the above copyright
//  notice, this list of conditions and the following disclaimer.
//  Redistributions in binary form must reproduce the above
//  copyright notice, this list of conditions and the following
//  disclaimer in the documentation and/or other materials provided
//  with the distribution. THIS SOFTWARE IS PROVIDED BY THE
//  COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND ANY EXPRESS OR
//  IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
//  WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR
//  PURPOSE ARE DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER
//  OR CONTRIBUTORS BE LIABLE FOR ANY DIRECT, INDIRECT, INCIDENTAL,
//  SPECIAL, EXEMPLARY, OR CONSEQUENTIAL DAMAGES (INCLUDING, BUT NOT
//  LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR SERVICES; LOSS
//  OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
//  CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT,
//  STRICT LIABILITY, OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE)
//  ARISING IN ANY WAY OUT OF THE USE OF THIS SOFTWARE, EVEN IF
//  ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.
//

#import "SupportViewController.h"

@interface SupportViewController () {
    CGFloat _contentHeight;
}

@property (nonatomic, strong) WKWebView* webView;

@end

@implementation SupportViewController

- (void)viewDidLoad {
    
    [super viewDidLoad];
    
    WKWebViewConfiguration *configuration = [[WKWebViewConfiguration alloc] init];
    self.webView = [[WKWebView alloc] initWithFrame:self.view.bounds configuration:configuration];
    self.webView.autoresizingMask = UIViewAutoresizingFlexibleWidth | UIViewAutoresizingFlexibleHeight;
    self.webView.navigationDelegate = self;
    self.webView.opaque = NO;
    self.webView.backgroundColor = [UIColor clearColor];
    self.webView.scrollView.backgroundColor = [UIColor clearColor];
    self.webView.scrollView.decelerationRate = UIScrollViewDecelerationRateNormal;
    self.webView.scrollView.showsVerticalScrollIndicator = ([UIDevice currentDevice].userInterfaceIdiom == UIUserInterfaceIdiomPhone);
    self.webView.alpha = 0.0;
    
    [self.view addSubview:self.webView];
    
    NSString *supportPath = [[NSBundle mainBundle] pathForResource:@"Support" ofType:@"html"];
    if (supportPath != nil) {
        NSString *html = [NSString stringWithContentsOfFile:supportPath
                                                   encoding:NSUTF8StringEncoding
                                                      error:nil];
        if (html != nil) {
            [self.webView loadHTMLString:html baseURL:[[NSBundle mainBundle] bundleURL]];
        }
    }
    
    [self centerContent];
    
}

- (CGFloat)heightOfContentInScrollView:(UIScrollView *)scrollView {
    
    return _contentHeight;
    
}

- (void)webView:(WKWebView *)webView didFinishNavigation:(WKNavigation *)navigation {
    
    [UIView animateWithDuration:0.5
                          delay:0.0
                        options:UIViewAnimationOptionCurveEaseOut
                     animations:^{
                         self.webView.alpha = 1.0;
                     } completion:nil];
    
    __weak typeof(self) weakSelf = self;
    [self.webView evaluateJavaScript:@"document.getElementById('contentholder').getBoundingClientRect().top + document.getElementById('contentholder').getBoundingClientRect().height"
                   completionHandler:^(id result, NSError *error) {
                       SupportViewController *strongSelf = weakSelf;
                       if (strongSelf != nil && [result respondsToSelector:@selector(doubleValue)]) {
                           strongSelf->_contentHeight = [result doubleValue];
                           [strongSelf centerContent];
                       }
                   }];
    
}

- (void)webView:(WKWebView *)webView decidePolicyForNavigationAction:(WKNavigationAction *)navigationAction decisionHandler:(void (^)(WKNavigationActionPolicy))decisionHandler {
    
    if (navigationAction.navigationType == WKNavigationTypeLinkActivated || navigationAction.navigationType == WKNavigationTypeFormSubmitted) {
        if (navigationAction.request.URL != nil) {
            [[UIApplication sharedApplication] openURL:navigationAction.request.URL options:@{} completionHandler:nil];
        }
        decisionHandler(WKNavigationActionPolicyCancel);
        return;
    }
    
    decisionHandler(WKNavigationActionPolicyAllow);
    
}

@end
