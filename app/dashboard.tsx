import React from 'react';
import Image from 'next/image';

export default function Dashboard() {
  return (
    <div style={{ minHeight: '100vh', background: '#f4f8ff', fontFamily: 'sans-serif' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '24px 40px 16px 40px', background: '#fff', borderBottom: '1px solid #e0e0e0' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ width: '32px', height: '32px', borderRadius: '50%', overflow: 'hidden' }}>
            <Image
              src="/images/logo.jpg"
              alt="App logo"
              width={32}
              height={32}
              style={{ objectFit: 'cover', width: '100%', height: '100%' }}
              priority
            />
          </div>
          <span style={{ fontWeight: 600, fontSize: '18px' }}>Academic Activity Tracker</span>
        </div>
        <span style={{ color: '#555', fontWeight: 500, fontSize: '15px', cursor: 'pointer' }}>Logout</span>
      </div>

      <div style={{ maxWidth: '1100px', margin: '32px auto', padding: '0 24px' }}>
        <h2 style={{ fontWeight: 600, fontSize: '22px', marginBottom: '4px' }}>Dashboard</h2>
        <p style={{ color: '#888', marginBottom: '24px' }}>Welcome back! Here's your academic overview</p>

        <div style={{ display: 'flex', gap: '18px', marginBottom: '24px' }}>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>5</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Total Tasks</div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>0</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Today's Tasks</div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>5</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Subjects</div>
          </div>
          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '18px', textAlign: 'center' }}>
            <div style={{ fontWeight: 600, fontSize: '20px' }}>20%</div>
            <div style={{ color: '#888', fontSize: '15px', marginTop: '4px' }}>Completion Rate</div>
          </div>
          <button style={{ background: '#f4f8ff', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '8px 16px', fontWeight: 500, marginLeft: '8px', cursor: 'pointer' }}>Archive</button>
        </div>

        <div style={{ display: 'flex', gap: '24px' }}>
          <div style={{ flex: 2, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
              <span style={{ fontWeight: 600, fontSize: '18px' }}>Calendar View</span>
              <span style={{ fontWeight: 500, fontSize: '16px', color: '#888' }}>March 2026</span>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '8px' }}>
              <thead>
                <tr style={{ color: '#888', fontWeight: 500 }}>
                  <th>S</th><th>M</th><th>T</th><th>W</th><th>T</th><th>F</th><th>S</th>
                </tr>
              </thead>
              <tbody>
                {[...Array(5)].map((_, weekIdx) => (
                  <tr key={weekIdx}>
                    {[...Array(7)].map((_, dayIdx) => {
                      const day = weekIdx * 7 + dayIdx + 1;
                      return day <= 31 ? (
                        <td key={day} style={{ padding: '6px', textAlign: 'center', borderRadius: '6px', background: day === 1 || day === 10 || day === 12 || day === 15 ? '#f4f8ff' : 'transparent', color: '#1976f2', fontWeight: day === 1 || day === 10 || day === 12 || day === 15 ? 600 : 400 }}>{day}</td>
                      ) : <td key={day}></td>;
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div style={{ flex: 1, background: '#fff', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)', padding: '24px' }}>
            <span style={{ fontWeight: 600, fontSize: '18px', marginBottom: '12px', display: 'block' }}>Upcoming Tasks</span>
            <div style={{ marginBottom: '12px', borderLeft: '4px solid #ffa726', paddingLeft: '8px', background: '#fffbe6', borderRadius: '6px' }}>
              <div style={{ fontWeight: 500 }}>Research Paper <span style={{ float: 'right', color: '#ffa726', fontWeight: 600, fontSize: '13px' }}>medium</span></div>
              <div style={{ color: '#888', fontSize: '13px' }}>Science</div>
              <div style={{ color: '#888', fontSize: '13px' }}>Tomorrow • 10:00 AM</div>
            </div>
            <div style={{ marginBottom: '12px', borderLeft: '4px solid #ef5350', paddingLeft: '8px', background: '#fffbe6', borderRadius: '6px' }}>
              <div style={{ fontWeight: 500 }}>Math Assignment <span style={{ float: 'right', color: '#ef5350', fontWeight: 600, fontSize: '13px' }}>high</span></div>
              <div style={{ color: '#888', fontSize: '13px' }}>Mathematics</div>
              <div style={{ color: '#888', fontSize: '13px' }}>Tomorrow • 2:00 PM</div>
            </div>
            <div style={{ marginBottom: '12px', borderLeft: '4px solid #ef5350', paddingLeft: '8px', background: '#fffbe6', borderRadius: '6px' }}>
              <div style={{ fontWeight: 500 }}>Lab Report <span style={{ float: 'right', color: '#ef5350', fontWeight: 600, fontSize: '13px' }}>high</span></div>
              <div style={{ color: '#888', fontSize: '13px' }}>Chemistry</div>
              <div style={{ color: '#888', fontSize: '13px' }}>Mar 12 • 4:00 PM</div>
            </div>
            <div style={{ marginBottom: '12px', borderLeft: '4px solid #ffa726', paddingLeft: '8px', background: '#fffbe6', borderRadius: '6px' }}>
              <div style={{ fontWeight: 500 }}>English Essay <span style={{ float: 'right', color: '#ffa726', fontWeight: 600, fontSize: '13px' }}>medium</span></div>
              <div style={{ color: '#888', fontSize: '13px' }}>English</div>
              <div style={{ color: '#888', fontSize: '13px' }}>Mar 15</div>
            </div>

            <span style={{ fontWeight: 600, fontSize: '16px', marginTop: '18px', display: 'block' }}>Tasks by Subject</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '8px' }}>
              <span style={{ background: '#1976f2', color: '#fff', borderRadius: '6px', padding: '4px 10px', fontWeight: 500 }}>M Mathematics</span>
              <span style={{ background: '#43a047', color: '#fff', borderRadius: '6px', padding: '4px 10px', fontWeight: 500 }}>S Science</span>
              <span style={{ background: '#8e24aa', color: '#fff', borderRadius: '6px', padding: '4px 10px', fontWeight: 500 }}>H History</span>
              <span style={{ background: '#ef5350', color: '#fff', borderRadius: '6px', padding: '4px 10px', fontWeight: 500 }}>C Chemistry</span>
              <span style={{ background: '#ffa726', color: '#fff', borderRadius: '6px', padding: '4px 10px', fontWeight: 500 }}>E English</span>
            </div>
            <div style={{ color: '#888', fontSize: '13px', marginTop: '8px' }}>
              <span>Mathematics 1</span> • <span>Science 1</span> • <span>History 1</span> • <span>Chemistry 1</span> • <span>English 1</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '18px', marginTop: '32px' }}>
          <div style={{ flex: 1, background: '#e3edff', borderRadius: '12px', padding: '18px', textAlign: 'center', color: '#1976f2', fontWeight: 600 }}>
            Pending
            <div style={{ fontWeight: 700, fontSize: '22px', marginTop: '6px' }}>3</div>
          </div>
          <div style={{ flex: 1, background: '#fffbe6', borderRadius: '12px', padding: '18px', textAlign: 'center', color: '#ffa726', fontWeight: 600 }}>
            Ongoing
            <div style={{ fontWeight: 700, fontSize: '22px', marginTop: '6px' }}>1</div>
          </div>
          <div style={{ flex: 1, background: '#e6f9ed', borderRadius: '12px', padding: '18px', textAlign: 'center', color: '#43a047', fontWeight: 600 }}>
            Completed
            <div style={{ fontWeight: 700, fontSize: '22px', marginTop: '6px' }}>1</div>
          </div>
        </div>
      </div>
    </div>
  );
}
