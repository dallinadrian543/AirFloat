import React from 'react';

export const SupportView: React.FC = () => {
  return (
    <div
      className="airfloat-scrollview"
      style={{
        width: '100%',
        height: '100%',
        overflowY: 'auto',
        padding: '28px 20px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <div className="airfloat-support-content">
        <img
          src="/assets/AirFloatLogo-Support@2x.png"
          alt="AirFloat Logo"
          style={{
            width: 64,
            height: 64,
            margin: '0 auto',
            display: 'block',
          }}
        />
        <h1>Support</h1>
        <p>
          AirFloat is the result of countless hours of work. It is a complete
          reimplementation of the AirPlay audio protocol. And as such it has been
          almost four months in the works as a full time project.
        </p>
        <p>
          AirFloat is made freely available to the jailbreak community as an homage
          to all the great work being done in the pursuit of making iOS an even
          greater platform.
        </p>
        <p>
          If you like AirFloat and like using it, please consider supporting me in
          the continuous development and maintenance of the app.
        </p>
        <p>Thanks!</p>
        <p style={{ marginTop: 30, marginBottom: 30 }}>
          <a
            href="https://www.paypal.com/cgi-bin/webscr?cmd=_s-xclick&hosted_button_id=R59FM5PEGHT6E"
            target="_blank"
            rel="noopener noreferrer"
          >
            <img
              src="/assets/PayPalDonate@2x.png"
              alt="Donate"
              style={{ width: 92, height: 47, border: 'none' }}
            />
          </a>
        </p>
        <p style={{ color: 'rgba(255,255,255,0.8)' }}>
          Source codes are available through{' '}
          <a
            href="https://www.github.com/trenskow/AirFloat"
            target="_blank"
            rel="noopener noreferrer"
          >
            GitHub
          </a>
          .
        </p>
      </div>
    </div>
  );
};
