// ぴょんぴょん冒険: level data. Each level is a list of chunks (ASCII tile maps, 13 rows high) glued left to right.
// A chunk = a floor profile (one char per column, rows 10-12) plus the rows above it (row 9 is the row the hero stands in).
//   floor: '#' ground  '.' pit  '~' water  'i' ice  '>' '<' conveyors  '^' spikes  'S' spring  '_' ground with no grass
//   tile chars: see HopEngine (c coin, m medal, ? ! B blocks, - one-way, S spring, K checkpoint, G goal, D/d burrow pair, o ring, w updraft, f fake wall ...)
//   enemy chars: b bug, n windup, j frog, a bat, p balloon, t cannon, s pin cushion, r roller, y drip, e bird, l pendulum, u umbrella; M N F platforms; Q C R gear; X boss
// The same chunks feed the daily generator (every chunk is proven passable by the solver, see tools/tests/unit/hop-levels.test.js).
(function (root) {
  'use strict';
  const H = 13;
  const CHUNKS = {};
  function ch(name, floor, rows, o) {
    const W = floor.length;
    const out = [];
    for (let y = 0; y < 10; y++) out.push((((rows && rows[y]) || '') + ' '.repeat(W)).slice(0, W));
    const f = [[], [], []];
    for (const c of floor) {
      const col = c === '#' ? ['#', '#', '#'] : c === '_' ? ['#', '#', '#'] : c === '.' ? [' ', ' ', ' '] : c === '~' ? ['~', '~', '#'] : c === 'i' ? ['i', '#', '#'] : c === '>' ? ['>', '#', '#'] : c === '<' ? ['<', '#', '#']
        : c === '^' ? ['^', '#', '#'] : c === 'S' ? ['S', '#', '#'] : c === 'Z' ? ['Z', '#', '#'] : ['#', '#', '#'];
      for (let k = 0; k < 3; k++) f[k].push(col[k]);
    }
    const fl = f.map(a => a.join(''));
    for (let k = 0; k < 3; k++) { const ov = rows && rows[10 + k]; if (ov) fl[k] = fl[k].split('').map((c, i) => (ov[i] && ov[i] !== ' ' ? ov[i] : c)).join(''); }
    CHUNKS[name] = { name, rows: out.concat(fl), w: W, opt: o || {} };
  }
  function raw(name, rows, o) { const W = Math.max.apply(null, rows.map(r => r.length)); CHUNKS[name] = { name, rows: rows.map(r => (r + ' '.repeat(W)).slice(0, W)), w: W, opt: o || {} }; }

  // =============================== world 1: patchwork meadow ===============================
  ch('start', '##############', { 8: '    c c c', 9: '  P' });
  ch('goal', '################', { 7: '           c', 9: '           G' });
  ch('plain', '############', { 8: '  c c c c' });
  ch('hill1', '####################', { 8: '    c c         c c', 9: '        ###  b' });
  ch('bugs', '######################', { 8: '    c c c', 9: '     b     b     b' });
  ch('gap3', '#####...#####', { 7: '      c', 8: '     c c' });
  ch('gap4', '######....######', { 5: '      m', 7: '       c c', 8: '      c   c' });
  ch('qrow', '####################', { 4: '    m', 6: '     ?B?B?', 9: '            b' });
  ch('cp', '##########', { 9: '    K' });
  ch('stairs', '################', { 5: '       m', 7: '      ###', 8: '     ####', 9: '    #####' });
  ch('pitplat', '#####...#####...#####', { 7: '      c       c', 8: '      -       -', 9: '    m' });
  ch('fakewall', '################', { 7: '      ####', 8: '      ffff', 9: '      fmff' });
  ch('bugs2', '##################', { 8: '   c c c c', 9: '    b  b    b' });
  // world 1-2: spring valley
  ch('springA', '#####S#########', { 3: '   c       c c', 5: '  c         c' });
  ch('springUp', '###########', { 4: '  m', 7: '       ###' });
  ch('frogs', '########################', { 8: '   c c', 9: '       j        j' });
  ch('springGap', '####S.......#####', { 5: '       c c c' });
  ch('boots', '##############', { 6: '   ?!?', 9: '       b' });
  ch('burrowA', '############', { 9: '  D' });
  ch('tallwall', '######################', { 4: '          m', 7: '          ##', 8: '   c c    ##  c', 9: '    c  b  ##   j' });
  ch('pits2', '####..####..####', { 8: '   c    c' });
  ch('canyon', '###..###..###..###', { 8: '  c   c   c', 9: '   c   c' });
  raw('secretA', ['##############', '##############', '##############', '##############', '##############', '##############', '#            #', '#     c c c  #', '#  m   m     #', '# d      c   #', '##############', '##############', '##############'], { secret: 1 });
  // world 1-3: patch bridge
  ch('bridgeH', '###........###', { 7: '   c   c', 9: '    M' });
  ch('bats', '####################', { 6: '     a       a', 8: '   c c   c c' });
  ch('balloons', '######..######..######', { 6: '       p', 7: '', 8: '        p', 9: '  c' });
  ch('crumbles', '####.......####', { 9: '    F   F' });

  // ---- world 1, the courses built around the reverse side (Z = the big button, { front patch, } back patch)
  ch('flipOn', '#####Z##########', { 8: '         c c c' });
  ch('flipOff', '########Z#######', { 8: '   c c' });
  // worlds 2 and up: the button lies in a low gateway, so nobody jumps past it by accident
  ch('gateOn', '#######Z########', { 0: '      ###', 1: '      ###', 2: '      ###', 3: '      ###', 4: '      ###', 5: '      ###', 6: '      ###', 7: '      ###', 8: '      ###  c c' });
  ch('gateOff', '#######Z########', { 0: '      ###', 1: '      ###', 2: '      ###', 3: '      ###', 4: '      ###', 5: '      ###', 6: '      ###', 7: '      ###', 8: '      ###  c' });
  // 1-1: the cushion side. show: just bounce / try: over a tall wall / twist: islands / combine: a tower with a medal on top
  ch('bnc1', '######################', { 3: '         c    c    c', 5: '    c   c c  c c  c c', 7: '   c c c' });
  ch('bnc2', '######################', { 4: '           c c', 5: '          ###', 6: '         c###c', 7: '          ###', 8: '          ###', 9: '          ###' });
  ch('bnc3', '####....####....####....####', { 3: '            cc      cc', 4: '      c    c  c    c  c', 5: '     c c' });
  ch('bnc4', '##########################', { 1: '              m', 3: '            #####', 4: '      c     #####', 5: '     c c    #####', 6: '    ###', 7: '    ###               p', 8: '    ###', 9: '    ###' });
  ch('bnc5', '######.....########', { 2: '        m', 5: '       c c' });
  // walls to kick between: a chimney with a prize (the way on is open below it)
  ch('kick1', '####################', { 1: '         m', 2: '       #   #', 3: '       # c #', 4: '       #   #', 5: '       # c #', 6: '       #   #' , 7: '         c' });
  ch('kick2', '######################', { 2: '        c  c', 3: '       #   ####', 4: '       # c ####', 5: '       #   ####', 6: '       # c ####', 7: '           ####', 8: '           ####', 9: '           ####' });
  ch('kick3', '#####...############', { 1: '         m', 2: '     #', 3: '     #', 4: '     # c #', 5: '     #   #', 6: '       c #', 7: '         #', 8: '         #', 9: '  c      #' });
  // 1-2: the side where every creature is a cushion. show: one / try: a tall wall / twist: a wide pit / combine: a ladder of them to the clouds
  ch('ride1', '######################', { 4: '           c', 5: '          c c', 9: '          b      b' });
  ch('ride2', '########################', { 4: '             c c', 5: '             ###', 6: '             ###', 7: '             ###', 8: '             ###', 9: '      b   b  ###' });
  ch('ride3', '#####............#####', { 4: '         c    c', 6: '        c c  c c', 8: '       p    p' });
  ch('ride4', '######################', { 1: '            m', 2: '           ---', 4: '               p', 6: '          p', 9: '     b' });
  ch('ride5', '####.............#####', { 3: '          c   c', 5: '      c  c c c c', 7: '      p   p   p' });
  ch('springTop', '#####S###########', { 2: '       m c c', 3: '       ------', 9: '            j' });
  ch('springRow', '####..S..S..S..#####', { 2: '         m', 4: '      c  c  c' });
  // 1-3: the bridge of two-sided patches. show: swap once / try: swap between two / twist: a button in the middle of the bridge / combine: a stair of both
  ch('swap1', '#####......######', { 8: '      c  c', 10: '     }}}}}}' });
  ch('swap0', '####......####', { 8: '     c  c', 10: '    {{{{{{' });
  ch('swap2', '######......Z.....#####', { 8: '       c  c   c c', 10: '      {{{{{{ }}}}}' });
  ch('swap3', '######################', { 1: '              m', 3: '            }}}}', 6: '      }}}', 7: '                  {{', 9: '  Z' });
  ch('swap4', '####.....................#####', { 5: '              c', 7: '     c   Z    c     Z', 8: '                        ', 9: '    {{{    }}}   }}}    {{', 10: '' });
  ch('swapWall', '################', { 4: '        m', 5: '      }}}}', 6: '      }  {', 7: '      }  {', 8: '      }  {', 9: '      }  {', 10: '  Z     Z' });
  // 1-4: the castle: a shaft to kick up, then the bear
  ch('shaft', '####################', { 0: '    ############', 1: '               #', 2: '          c    #', 3: '     #         ', 4: '     #   c  ####', 5: '     #      #', 6: '     #    c #', 7: '            #', 8: '            #', 9: '            #' });

  // =============================== world 2: toy factory ===============================
  ch('start2', '################', { 8: '    c c c', 9: '  P' });
  ch('startR', '################', { 8: '    c c c', 9: '  P     R' });
  ch('conv1', '######>>>>>>>>######', { 8: '   c c c c', 9: '        n      b' });
  ch('conv2', '####<<<<<<<<####', { 6: '      ?B?', 8: ' c      c', 9: '            b' });
  ch('convGap', '#####>>>>...>>>>#####', { 6: '          m', 8: '         c c' });
  ch('windups', '######################', { 8: '    c c', 9: '      n       n' });
  ch('spikes', '####^^^^####', { 7: '      c c' });
  ch('spikeRow', '###^^^####^^^###', { 7: '    c  c' });
  ch('pend1', '##################', { 3: '         l', 8: '   c c   c c' });
  ch('cannons', '########################', { 6: '           ?', 9: '         t   #   t' });
  ch('pendRow', '##########################', { 3: '      l      l', 4: '                   l' });
  ch('rollers', '######################', { 8: '   c c', 9: '              r' });
  ch('pins', '######################', { 8: '   c c   c c', 9: '     s    b    s' });
  ch('updraft', '####...........####', { 2: '        www', 3: '        www', 4: '        www', 5: '        www', 6: '        www', 7: '        www', 8: '        www', 9: '        www', 10: '', 11: '', 12: '' });
  ch('capeBlock', '############', { 6: '  ?!?', 9: '    b' });
  ch('ribbonGap', '####..........####', { 4: '      o     o', 9: ' R' });
  ch('umbrellas', '######################', { 8: '    c c', 9: '      u       u' });
  ch('drips', '######################', { 2: '    ############', 3: '    y  y  y', 8: '    c  c  c' });
  ch('birds', '######################', { 6: '      e     e' });
  ch('cp2', '############', { 9: '    K' });

  // boss arenas (a gate closes the exit until the boss is down)
  const arena = (r9) => ['####################################', '####################################', '####################################', '                                    ', '                                    ', '                                    ', '                                    ', '                                    ', '                                    ', r9, '####################################', '####################################', '####################################'];
  raw('arenaBear', arena('                    X               '), { arena: 1 });
  raw('arenaGeneral', arena('                    X               '), { arena: 1 });


  // ---- world 2, the courses built around the reverse side
  // 2-1: the ground runs with you. show: coins to run through / try: jump the gaps / twist: duck and jump / combine: stairs over a long pit
  ch('dash1', '##########################', { 6: '            c c', 7: '           c   c', 8: '    c c c         c c c' });
  ch('dash2', '######...######...######....######', { 6: '       c        c         c', 7: '      c c      c c       c c' });
  ch('dash3', '################################', { 3: '                        m', 7: '          ###       ####', 8: '                 c c', 9: '                    ####' });
  ch('dash4', '#####....................#####', { 4: '                 c', 5: '            c   ----', 6: '           ----', 7: '       c', 8: '      ----', 9: '' });
  // 2-2: patches that take turns on the beat. show: a floor in two halves / try: steps / twist: over a long pit / combine: a tower to a medal
  ch('beat1', '####................####', { 8: '      c    c     c', 10: '    }}}}{{{{}}}}{{{{' });
  ch('beat2', '######################', { 1: '                 m', 3: '                }}}', 5: '           {{{', 7: '      }}}', 8: '   c' });
  ch('beat3', '#####..................#####', { 6: '        c     c     c', 8: '       {{{   }}}   {{{', 9: '' });
  ch('beat4', '####......####......####', { 3: '     l         ', 10: '    }}}}}}    {{{{{{' });
  // 2-3: a giant. show: walk through creatures / try: break the wall / twist: only the ground holds a giant / combine: the big wall with a medal behind
  ch('gia1', '########################', { 8: '       c c  c c  c c', 9: '      b   b   b   n' });
  ch('gia2', '######################', { 5: '         BB', 6: '         BB', 7: '     c c BB  c c', 8: '         BB', 9: '         BB' });
  ch('gia3', '#####...######...######', { 6: '      c        c', 7: '     c c      c c' });
  ch('gia4', '##########################', { 1: '      ##############', 2: '      #       B', 3: '      #   m   B', 4: '      #########B', 5: '            BBBB', 6: '            BBBB', 7: '            BBBB', 8: '            BBBB', 9: '            BBBB' });
  // 2-4: before the general: kicks between moving belts
  ch('beltKick', '#####>>>###############', { 1: '           m', 3: '       #   #', 4: '       # c #', 5: '       #   #', 6: '         c #', 7: '           #', 8: '           #', 9: '           #' });

  // =============================== world 3: bathtub bay (water, ice, soap boats) ===============================
  ch('pool1', '####~~~~~~####', { 7: '     p', 8: '       c c' });
  ch('pool2', '###~~~~~~~~~~###', { 9: '      --  --', 11: '        m' });
  ch('iceRun', 'iiiiiiiiiiiiiiii', { 9: '           n' });
  ch('iceGap', '####iii...iii####', { 8: '        c' });
  ch('iceSpring', 'iiiiSiiiiiiiii', { 4: '    c c', 9: '          n' });
  ch('iceSpikes', 'iii^^^iii^^^iii', { 7: '   c   c   c' });
  ch('startQ', '################', { 8: '    c c c', 9: '  P     Q' });
  ch('liftA', '###.......###', { 7: '          ###', 8: '          ###', 9: '    N     ###' });
  raw('arenaDuck', ['####################################', '####################################', '####################################', '                    X               ', '                                    ', '                                    ', '     ----                  ----     ', '                                    ', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~~', '####################################', '####################################', '####################################'], { arena: 1 });
  // 3-1: the air is a sea. show: a wave of coins / try: over and under the pillars / twist: a bottomless stretch with thorns above / combine: down into the box and up again
  ch('sky1', '############################', { 3: '           c c', 4: '         c     c', 5: '       c         c', 6: '     c             c', 7: '    c               c c' });
  ch('sky2', '##############################', { 0: '                ##', 1: '                ##', 2: '      c c       ##', 3: '      ##        ##        cc', 4: '      ##        ##        ##', 5: '      ##        ##        ##', 6: '      ##                  ##', 7: '      ##        c c       ##', 8: '      ##                  ##', 9: '      ##                  ##' });
  ch('sky3', '####......................####', { 0: '      vvvvvvvvvvvvvvvvvv', 3: '          c        c', 4: '       a      c         c', 5: '                  a', 6: '', 8: '         ^^^     ^^^', 9: '         ###     ###' });
  ch('sky4', '################################', { 0: '         ##############', 1: '         #            #', 2: '         #  c c  c c  #', 3: '         #   ######   #', 4: '         #   #    #   #', 5: '         #   # cm #   #', 6: '         #   #        #', 7: '     c   #   ######   #    c', 8: '    c c      #    #       c c', 9: '             #    #' });
  // 3-2: inside a soap bubble. show: a slow high hop / try: ledges far too high for plain feet / twist: long pits between icebergs / combine: over the thorns with balloons as stepping stones
  ch('fea1', '##########################', { 2: '          c c', 3: '        c     c', 4: '       c       c', 6: '      c         c', 8: '     c           c' });
  ch('fea2', '############################', { 3: '                 c c', 4: '                #####', 5: '                #####', 6: '      c c       #####', 7: '      ####      #####', 8: '      ####      #####', 9: '      ####      #####' });
  ch('fea3', 'iii.........iii.........iiii', { 3: '      c c c       c c c', 5: '     c     c     c     c' });
  ch('fea4', '####^^^^^^^^^^^^^^^^^^^^####', { 3: '         c     c', 4: '              m', 6: '      p       p       ', 7: '                    p' });
  // 3-3: the picture is upside down, as seen on the water. show: coins and one creature / try: small pits / twist: soap bars / combine: steps with a medal high up (low down!)
  ch('mir1', '##########################', { 7: '     c c     c c', 8: '    c   c   c   c', 9: '                   b' });
  ch('mir2', '######..#####...####...######', { 6: '      cc      c      c', 7: '     c  c    c c    c c' });
  ch('mir3', '#####.................#####', { 6: '       c c     c c', 7: '     M       M' });
  ch('mir4', '##########################', { 2: '                 m', 4: '              --------', 6: '        ####', 7: '        ####   c c', 8: '    ########', 9: '    ########    b' });
  // =============================== world 4: snowglobe peaks (wind, ice, icicles, the owl) ===============================
  raw('arenaOwl', arena('                    X               '), { arena: 1 });
  ch('snowHill', '####################', { 8: '    c c         c c', 9: '        ###  s' });
  // 4-1: a wind that blows ahead, rests and blows back. show: feel it / try: a pit only a tail wind carries you over / twist: duck behind nothing and wait / combine: posts
  ch('gus1', '##############################', { 5: '        c c         c c', 7: '      c     c     c     c', 8: '                    ', 9: '          #         #' });
  ch('gus2', '########.......########.......######', { 6: '          c c            c c', 7: '        c     c       c      c' });
  ch('gus3', '######^^^^###...###^^^^^######', { 6: '                  ', 7: '      cc      c     cc', 9: '            s' });
  ch('gus4', '####.....##.....##......##.....####', { 5: '      c c    c c     cc     c c' });
  // 4-2: inside a rolling snowball. show: creatures fly / try: run-up and through the bricks / twist: a pit that needs full speed / combine: three walls in a row
  ch('bal1', '####################################', { 8: '        c c c c   c c c c', 9: '            b   b     b b   b' });
  ch('bal2', '################################', { 7: '                  BB', 8: '     c c c c      BB   c c', 9: '                  BB' });
  ch('bal3', '########################........########', { 7: '                          c c c', 8: '     c c c c c          c' });
  ch('bal4', '########################################', { 4: '                             m', 5: '                            BBB', 6: '                   ', 7: '               BB     BB    BBB', 8: '    c c c      BB  c  BB  c BBB', 9: '               BB     BB    BBB' });
  // 4-3: fall up and walk on the ceiling. show: the ceiling is a floor / try: holes in the ceiling / twist: icicles are steps now / combine: pits below, holes above, a medal between
  const cave = '##########################################';
  const cv = (name, floor, rows, o) => { const w = floor.length, r = Object.assign({}, rows); for (const y of [0, 1, 2]) r[y] = r[y] || cave.slice(0, w); ch(name, floor, r, o); };
  cv('caveIn', '####################', { 8: '    c c   c c' });
  cv('cei0', '#####Z##############', { 3: '    ###', 4: '    ###   c c c', 5: '    ###', 6: '    ###', 7: '    ###', 8: '    ###' });
  cv('cei1', '####^^^^^^^^^^^^^^^^^^####', { 4: '      c c   c c   c c' });
  cv('cei2', '###........................###', { 0: '#######...######....##########', 1: '#######...######....##########', 2: '#######...######....##########', 5: '        c        c c' });
  cv('cei3', '###......................###', { 3: '      ###    #####', 4: '      ###    #####', 5: '             #####', 6: '       c       c' });
  cv('cei4', '####^^^^^^^^^^^^^^^^^^^^^^^^', { 0: '########....#####....#######', 1: '########....#####....#######', 2: '########....#####....#######', 5: '              m', 6: '         c        cc' });
  cv('ceiCp', '##############', { 3: '     K' });
  cv('ceiOff', '##################', { 2: '########Z#########', 4: '#########', 5: '#########', 6: '#########', 7: '#########', 8: '#########', 9: '#########' });
  // =============================== world 5: midnight toybox (dark) ===============================
  ch('lampHall', '####################', { 6: '    a     a', 8: '   c  c  c  c' });
  ch('clockTower', '########################', { 3: ' l      l      l', 9: '   b          b' });
  ch('burrowP', '############', { 9: '  (' });
  raw('secretB', ['##############', '##############', '##############', '##############', '##############', '##############', '#            #', '#   c c c    #', '#  m     m   #', '# )      c   #', '##############', '##############', '##############'], { secret: 1 });
  raw('arenaMouse', arena('                    X               '), { arena: 1 });
  // 5-1: a shadow play. The lamp lights up, all is black cut-outs, and the back patches are the only bridge. show / try / twist: change sides in the middle / combine: stairs
  ch('sha1', '#####..............#####', { 7: '        c  c  c', 9: '', 10: '#####}}}}..}}}}..}}#####' });
  ch('sha2', '############################', { 2: '         {{', 3: '         {{      c c c', 4: '         {{', 5: '         {{    }}}}}}}', 6: '         {{', 7: '    }}}  {{', 8: '         {{', 9: '            b     b' });
  ch('sha3', '#####.........#Z#.........######', { 6: '       c   c      c   c', 7: '              #  ', 8: '               ', 10: '#####}}}..}}}}#Z#{{{..{{{{######' });
  ch('sha4', '######..................######', { 2: '              m', 3: '             }}}', 5: '        }}}       }}}', 6: '                   c', 8: '   }}}       }}}       }}}' });
  // 5-2: time only runs while you move. show: pendulums stop when you stop / try: ride a soap bar and halt / twist: cannon balls hang in the air / combine
  ch('tim1', '################################', { 3: '       l     l     l     l', 8: '     c     c     c     c' });
  ch('tim2', '#####.....................#####', { 7: '       c c       c c', 9: '      M         M' });
  ch('tim3', '################################', { 4: '                     l', 8: '    c c     c c     c c', 9: '         t   r   t      r' });
  ch('tim4', '####................####', { 3: '      l      l', 7: '       c      c', 9: '    M      M' });
  // 5-3: burrows in the ceiling. A wall shuts the hall from top to bottom: only the holes up there go on
  cv('ceb1', '####^^^^^^^^^^######################', { 3: '         [ ###  ]', 4: '           ###       c c', 5: '           ###', 6: '           ###', 7: '           ###', 8: '           ###', 9: '           ###' });
  cv('ceb2', '##....................####', { 0: '#######....####...########', 1: '#######....####...########', 2: '#######....####...########', 3: '', 5: '       c c     c', 6: '                m' });
  // =============================== world 6: the toymaker's atelier ===============================
  raw('arenaGolem', arena('                    X               '), { arena: 1 });
  ch('windGap', '####...........####', { 2: '        www', 3: '        www', 4: '        www', 5: '        www', 6: '        www', 7: '        www', 8: '        www', 9: '        www' });

  // 6-x: two reverse sides in one course, each asked once more in a new way
  ch('w6b1', '####.....##.....#####......#######', { 3: '                        c c', 5: '      c c    c c        c c' });
  ch('w6b2', '##########################', { 1: '              m', 2: '           ########', 3: '           #      #', 4: '           # c  c #', 5: '           #      #', 6: '    ###', 7: '    ###    ', 8: '    ###           #', 9: '    ###    b  b   #' });
  ch('w6g1', '######.......###^^^^###.......######', { 5: '        c c              c c', 6: '      c     c          c     c', 9: '              ' });
  ch('w6d1', '######....####....####.....########', { 5: '       c        c        c', 6: '      c c      c c      c c', 7: '                             ##', 8: '            #               ###', 9: '            #              ####' });
  ch('w6e1', '#####......................#####', { 4: '              m', 5: '               ', 7: '            {{{{     ', 8: '', 9: '', 10: '#####}}}}{{{..}}}..{{{}}}}}#####' });
  ch('w6s1', '##############################', { 0: '     ####           ####', 1: '     ####           ####', 2: '     ####    c c    ####', 3: '     ####   #####   ####', 4: '     ####   #####   ####', 5: '     ####   #####   ####', 6: '            #####', 7: '      c     #####    c c', 8: '     c c    #####  a', 9: '            #####' });
  ch('w6t1', '####................##########', { 3: '      l       l       l', 7: '      c  c  c', 9: '    M       M         t' });
  ch('w6h1', '############################', { 4: '              ####', 5: '              BBBB   c c', 6: '              BBBB', 7: '     c c      BBBB', 8: '              BBBB', 9: '     b  b     BBBB   n   n' });
  ch('w6k1', '#####................#####', { 5: '           }}}', 7: '      }}}       }}}', 6: '            c' });

  // ===== the level list =====
  // parts: chunk names. A part can also be an array [name, replace-map] for the daily generator.
  const LEVELS = [];
  const PENDING = [];    // levels still being proven by the solver; they move into LEVELS when done
  function lvlP(id, world, name, theme, parts, o) { PENDING.push(Object.assign({ id, world, name, theme, parts }, o || {})); }
  function lvl(id, world, name, theme, parts, o) { LEVELS.push(Object.assign({ id, world, name, theme, parts }, o || {})); }
  lvl('1-1', 1, { ja: 'はじめの丘', en: 'First Hill' }, 'meadow', ['start', 'hill1', 'bugs', 'gap3', 'qrow', 'stairs', 'pitplat', 'cp', 'flipOn', 'bnc1', 'bnc2', 'bnc3', 'cp', 'bnc4', 'bnc5', 'flipOff', 'bugs2', 'fakewall', 'gap4', 'hill1', 'goal'], { par: 75, rev: 2, flip: 'bouncy', gimmick: { ja: 'うらがえすと、地面がクッション', en: 'Turn it over: the ground is a cushion' }, gear: null, put: [[4, 7, 6, '!'], [6, 4, 9, ' '], [18, 6, 5, 'c']] });
  lvl('1-2', 1, { ja: 'ばねの谷', en: 'Spring Valley' }, 'meadow', ['start', 'springA', 'frogs', 'springTop', 'boots', 'springRow', 'burrowA', 'cp', 'flipOn', 'ride1', 'ride2', 'ride3', 'cp', 'ride4', 'ride5', 'flipOff', 'tallwall', 'canyon', 'plain', 'springGap', 'goal', 'secretA'], { par: 75, rev: 2, flip: 'ride', gimmick: { ja: 'うらがえすと、いきものがトランポリン', en: 'Turn it over: creatures are trampolines' }, gear: 'boots', put: [[16, 10, 4, 'c']] });
  lvl('1-3', 1, { ja: 'つぎはぎ橋', en: 'Patchwork Bridge' }, 'meadow', ['start', 'bats', 'bridgeH', 'swap0', 'flipOn', 'swap1', 'flipOff', 'swap2', 'cp', 'flipOff', 'swap3', 'kick1', 'swapWall', 'cp', 'swap4', 'crumbles', 'balloons', 'plain', 'goal'], { par: 75, rev: 2, flip: 'swap', gimmick: { ja: 'おもての布と、うらの布', en: 'Front patches and back patches' }, gear: null, put: [[1, 5, 6, '!'], [2, 7, 6, 'm'], [15, 7, 5, 'm']] });
  lvl('1-4', 1, { ja: 'ツギハギぐまのしろ', en: 'Patchbear Castle' }, 'meadow', ['start', 'bugs', 'kick2', 'gap4', 'kick3', 'cp', 'flipOn', 'bnc2', 'flipOff', 'cp', 'arenaBear', 'goal'], { par: 60, rev: 2, flip: 'bouncy', gimmick: { ja: 'かべけりの城と、ボス：ツギハギぐま', en: 'Wall kicks and the boss: Patchbear' }, boss: 'bear', put: [[1, 12, 6, '!'], [1, 9, 7, 'm'], [2, 12, 1, 'm'], [7, 11, 2, 'm']] });
  lvl('2-1', 2, { ja: 'ベルトコンベア工場', en: 'Conveyor Works' }, 'factory', ['start2', 'conv1', 'conv2', 'convGap', 'windups', 'spikes', 'cp2', 'gateOn', 'dash1', 'dash2', 'dash3', 'cp2', 'dash1', 'dash4', 'gateOff', 'conv1', 'spikeRow', 'plain', 'goal'], { par: 70, rev: 2, flip: 'dash', gimmick: { ja: 'うらがえすと、足がひとりでに走りだす', en: 'Turn it over: your feet run by themselves' }, put: [[2, 7, 6, '!'], [1, 9, 6, 'm'], [2, 8, 4, 'm'], [12, 13, 5, 'm']] });
  lvl('2-2', 2, { ja: 'ふりこの回廊', en: 'Pendulum Hall' }, 'factory', ['start2', 'pend1', 'cannons', 'pendRow', 'cp2', 'gateOn', 'beat1', 'beat2', 'beat3', 'cp2', 'beat4', 'gateOff', 'capeBlock', 'updraft', 'spikeRow', 'plain', 'goal'], { par: 75, rev: 2, flip: 'beat', gimmick: { ja: 'うらがえすと、布が拍子で入れかわる', en: 'Turn it over: patches swap on the beat' }, gear: 'cape', put: [[1, 9, 7, 'm'], [2, 11, 4, 'm'], [8, 14, 6, 'm'], [13, 9, 2, 'm']] });
  lvl('2-3', 2, { ja: 'リボンの吊り橋', en: 'Ribbon Rigging' }, 'factory', ['startR', 'umbrellas', 'ribbonGap', 'rollers', 'pins', 'cp2', 'gateOn', 'gia1', 'gia2', 'gia3', 'cp2', 'gia4', 'flipOff', 'drips', 'windups', 'plain', 'goal'], { par: 70, rev: 2, flip: 'giant', gimmick: { ja: 'うらがえすと、ぴょんたが巨大に', en: 'Turn it over: Pyonta becomes a giant' }, gear: 'ribbon', put: [[1, 7, 6, '!'], [1, 10, 6, 'm'], [2, 8, 6, 'm'], [4, 11, 7, 'm'], [9, 11, 5, 'm']] });
  lvl('2-4', 2, { ja: 'ぜんまいたいしょうの間', en: 'Windup General' }, 'factory', ['start2', 'conv1', 'beltKick', 'cp2', 'gateOn', 'dash1', 'dash2', 'gateOff', 'cp2', 'arenaGeneral', 'goal'], { par: 65, rev: 2, flip: 'dash', gimmick: { ja: 'ベルトの城と、ボス：ぜんまいたいしょう', en: 'A castle of belts and the Windup General' }, boss: 'general', put: [[1, 12, 6, '!'], [0, 9, 7, 'm'], [1, 10, 6, 'm'], [6, 16, 6, 'm'], [9, 5, 6, 'm']] });

  lvl('3-1', 3, { ja: 'あわあわの浅瀬', en: 'Bubble Shallows' }, 'bath', ['start2', 'bugs', 'pool1', 'frogs', 'pool2', 'cp', 'gateOn', 'sky1', 'sky2', 'sky3', 'cp', 'sky4', 'gateOff', 'pool1', 'balloons', 'plain', 'goal'], { par: 90, rev: 2, flip: 'sky', gimmick: { ja: 'うらがえすと、空がぜんぶ海になる', en: 'Turn it over: the sky is a sea' }, put: [[1, 12, 6, '!'], [1, 10, 7, 'm'], [8, 16, 8, 'm'], [13, 6, 11, 'm']] });
  lvl('3-2', 3, { ja: 'つるつるタイル', en: 'Slippery Tiles' }, 'bath', ['start2', 'iceRun', 'iceGap', 'iceSpring', 'iceSpikes', 'cp', 'gateOn', 'fea1', 'fea2', 'fea3', 'cp', 'fea4', 'gateOff', 'windups', 'iceRun', 'plain', 'goal'], { par: 75, rev: 2, flip: 'feather', gimmick: { ja: 'うらがえすと、シャボン玉でふわふわ', en: 'Turn it over: you float in a soap bubble' }, put: [[2, 8, 6, 'm'], [3, 5, 3, 'm'], [8, 18, 2, 'm'], [13, 8, 7, 'm']] });
  lvl('3-3', 3, { ja: 'せっけんの船', en: 'Soap Boats' }, 'bath', ['startQ', 'bridgeH', 'bats', 'liftA', 'crumbles', 'cp', 'gateOn', 'mir1', 'mir2', 'mir3', 'cp', 'mir4', 'gateOff', 'cannons', 'bridgeH', 'plain', 'goal'], { par: 75, rev: 2, flip: 'mirror', gimmick: { ja: 'うらがえすと、水にうつって上下さかさ', en: 'Turn it over: upside down, as on the water' }, gear: 'boots', put: [[1, 7, 6, 'm'], [2, 10, 7, 'm'], [4, 6, 7, 'm'], [9, 14, 5, 'm']] });
  lvl('3-4', 3, { ja: 'ゴムあひるの入り江', en: 'Rubber Duck Cove' }, 'bath', ['start2', 'bugs', 'pool1', 'cp', 'gateOn', 'sky2', 'gateOff', 'cp', 'arenaDuck', 'goal'], { par: 65, rev: 2, flip: 'sky', gimmick: { ja: '空の海と、ボス：ゴムあひる', en: 'The sea in the sky and the Rubber Duck Sub' }, boss: 'duck', surfaceRow: 8, put: [[1, 12, 6, '!'], [0, 8, 7, 'm'], [1, 9, 7, 'm'], [2, 6, 11, 'm'], [5, 21, 7, 'm'], [8, 6, 5, 'm']] });
  lvl('4-1', 4, { ja: 'ふぶきの尾根', en: 'Blizzard Ridge' }, 'snow', ['start2', 'snowHill', 'gap4', 'pins', 'birds', 'cp', 'gateOn', 'gus1', 'gus2', 'gus3', 'cp', 'gus4', 'gateOff', 'canyon', 'snowHill', 'plain', 'goal'], { par: 90, rev: 2, flip: 'gust', wind: -0.05, gimmick: { ja: 'うらがえすと、行ったり来たりの大風', en: 'Turn it over: a gale that turns round' }, put: [[1, 4, 6, '!'], [1, 10, 6, 'm'], [3, 11, 7, 'm'], [8, 18, 4, 'm'], [11, 16, 6, 'm']] });
  lvl('4-2', 4, { ja: 'こおりのはしご', en: 'Frozen Ladders' }, 'snow', ['start2', 'iceRun', 'liftA', 'springUp', 'iceGap', 'cp', 'gateOn', 'bal1', 'bal2', 'bal3', 'cp', 'bal4', 'gateOff', 'frogs', 'iceSpikes', 'plain', 'goal'], { par: 80, rev: 2, flip: 'ball', gimmick: { ja: 'うらがえすと、雪玉になってころがる', en: 'Turn it over: roll in a snowball' }, put: [[1, 8, 7, 'm'], [2, 11, 5, 'm'], [4, 8, 6, 'm']] });
  lvl('4-3', 4, { ja: 'つららのほら穴', en: 'Icicle Cavern' }, 'snow', ['start2', 'drips', 'cannons', 'rollers', 'cp', 'caveIn', 'cei0', 'cei1', 'cei2', 'ceiCp', 'cei3', 'cei4', 'ceiOff', 'drips', 'pins', 'plain', 'goal'], { par: 80, rev: 2, flip: 'ceil', gimmick: { ja: 'うらがえすと、天井へおちて歩く', en: 'Turn it over: fall up and walk on the ceiling' }, put: [[1, 14, 7, 'm'], [2, 11, 4, 'm'], [3, 9, 7, 'm'], [7, 13, 5, 'm']] });
  lvl('4-4', 4, { ja: 'ふぶきフクロウの山頂', en: 'Blizzard Owl Summit' }, 'snow', ['start2', 'bugs', 'kick2', 'cp', 'gateOn', 'gus1', 'gus2', 'gateOff', 'cp', 'arenaOwl', 'goal'], { par: 75, rev: 2, flip: 'gust', gimmick: { ja: '大風の尾根と、ボス：ふぶきフクロウ', en: 'A gale and the boss: Blizzard Owl' }, boss: 'owl', put: [[1, 12, 6, '!'], [0, 8, 7, 'm'], [1, 10, 7, 'm'], [5, 18, 4, 'm'], [9, 6, 6, 'm'], [9, 28, 6, 'm']] });
  lvl('5-1', 5, { ja: 'くらやみの廊下', en: 'Lampless Hall' }, 'night', ['start2', 'lampHall', 'gap3', 'drips', 'pitplat', 'cp', 'gateOn', 'sha1', 'sha2', 'gateOff', 'cp', 'gateOn', 'sha3', 'gateOn', 'cp', 'sha4', 'gateOff', 'lampHall', 'plain', 'goal'], { par: 85, rev: 2, flip: 'shadow', dark: true, gimmick: { ja: 'うらがえすと、明かりがついて影絵の世界', en: 'Turn it over: the lamp lights a shadow play' }, put: [[1, 10, 6, '!'], [1, 6, 7, 'm'], [8, 20, 4, 'm'], [17, 5, 7, 'm']] });
  lvl('5-2', 5, { ja: 'ふりこ時計の塔', en: 'Pendulum Clock Tower' }, 'night', ['start2', 'clockTower', 'liftA', 'springUp', 'pendRow', 'cp', 'gateOn', 'tim1', 'tim2', 'cp', 'tim3', 'tim4', 'gateOff', 'clockTower', 'plain', 'goal'], { par: 80, rev: 2, flip: 'time', dark: true, gimmick: { ja: 'うらがえすと、止まるあいだ時間も止まる', en: 'Turn it over: time stops while you stand still' }, put: [[1, 8, 7, 'm'], [7, 15, 6, 'm'], [11, 10, 5, 'm'], [13, 12, 7, 'm']] });
  lvl('5-3', 5, { ja: 'ぬいぐるみの穴ぐら', en: 'Plushie Burrows' }, 'night', ['start2', 'burrowA', 'lampHall', 'burrowP', 'rollers', 'cp', 'caveIn', 'cei0', 'ceb1', 'ceiCp', 'ceb2', 'ceiOff', 'windups', 'plain', 'goal', 'secretA', 'secretB'], { par: 75, rev: 2, flip: 'ceil', dark: true, gimmick: { ja: 'うらがえすと、天井に穴ぐらがある', en: 'Turn it over: there are burrows in the ceiling' } });
  lvl('5-4', 5, { ja: 'とけいネズミの間', en: 'Clock Mouse Chamber' }, 'night', ['start2', 'lampHall', 'kick3', 'cp', 'gateOn', 'tim1', 'tim4', 'gateOff', 'cp', 'arenaMouse', 'goal'], { par: 85, rev: 2, flip: 'time', dark: true, boss: 'mouse', gimmick: { ja: '止まる時計と、ボス：とけいネズミ', en: 'Stopped clocks and the Clock Mouse' }, put: [[1, 12, 6, '!'], [0, 8, 7, 'm'], [6, 10, 5, 'm'], [9, 10, 6, 'm'], [9, 26, 6, 'm']] });
  lvl('6-1', 6, { ja: 'ネジの森', en: 'Screw Forest' }, 'atelier', ['startR', 'springA', 'umbrellas', 'ribbonGap', 'frogs', 'cp', 'gateOn', 'w6b1', 'w6b2', 'gateOff', 'cp', 'gateOn', 'gus1', 'w6g1', 'gateOff', 'ribbonGap', 'plain', 'goal'], { par: 85, rev: 2, flips: ['bouncy', 'gust'], gear: 'ribbon', gimmick: { ja: 'うらが2つ：はずむ地面と大風', en: 'Two reverse sides: cushions, then a gale' }, put: [[2, 12, 6, '!'], [1, 8, 3, 'm'], [2, 10, 7, 'm'], [3, 9, 6, 'm'], [12, 18, 4, 'm']] });
  lvl('6-2', 6, { ja: 'ぎこぎこ工房', en: 'Creaking Workshop' }, 'atelier', ['startQ', 'conv1', 'crumbles', 'pend1', 'cannons', 'cp', 'gateOn', 'w6d1', 'dash3', 'gateOff', 'cp', 'gateOn', 'beat1', 'w6e1', 'gateOff', 'convGap', 'plain', 'goal'], { par: 85, rev: 2, flips: ['dash', 'beat'], gear: 'boots', gimmick: { ja: 'うらが2つ：走りだす足と拍子の布', en: 'Two reverse sides: runaway feet, then the beat' }, put: [[1, 9, 6, 'm'], [2, 6, 7, 'm']] });
  lvl('6-3', 6, { ja: 'そらとぶ工房', en: 'Sky Workshop' }, 'atelier', ['start2', 'capeBlock', 'updraft', 'birds', 'cp', 'gateOn', 'w6s1', 'sky3', 'gateOff', 'cp', 'gateOn', 'w6t1', 'tim3', 'gateOff', 'windGap', 'birds', 'plain', 'goal'], { par: 90, rev: 2, flips: ['sky', 'time'], gear: 'cape', gimmick: { ja: 'うらが2つ：空の海と止まる時間', en: 'Two reverse sides: a sea of air, then stopped time' }, put: [[1, 8, 7, 'm'], [2, 9, 2, 'm'], [3, 9, 6, 'm'], [6, 14, 1, 'm'], [11, 12, 5, 'm']] });
  lvl('6-4', 6, { ja: 'ネジまわしゴーレムの間', en: 'Screwdriver Golem Hall' }, 'atelier', ['startR', 'conv1', 'kick2', 'cp', 'gateOn', 'w6h1', 'flipOff', 'cp', 'gateOn', 'w6k1', 'sha2', 'gateOff', 'cp', 'arenaGolem', 'goal'], { par: 100, rev: 2, flips: ['giant', 'shadow'], gear: 'ribbon', boss: 'golem', gimmick: { ja: '巨大化と影絵、そしてネジまわしゴーレム', en: 'A giant, a shadow play and the Screwdriver Golem' }, put: [[1, 12, 6, '!'], [0, 9, 7, 'm'], [1, 10, 6, 'm'], [10, 20, 4, 'm'], [13, 6, 6, 'm'], [13, 28, 6, 'm']] });

  // Worlds not released yet stay in PENDING (they are built and proven, but the map, the counters and the tests only see LEVELS). Stage 2 = set RELEASED_WORLDS to 6.
  const RELEASED_WORLDS = (typeof process !== 'undefined' && process.env && Number(process.env.HOP_WORLDS)) || 6;
  for (let i = LEVELS.length - 1; i >= 0; i--) if (LEVELS[i].world > RELEASED_WORLDS) PENDING.unshift(LEVELS.splice(i, 1)[0]);
  // ---- assemble
  function assemble(def) {
    const rows = []; for (let y = 0; y < H; y++) rows.push('');
    let x = 0, secrets = [], goalX = -1;
    const list = def.parts.slice();
    for (const part of list) {
      const c = CHUNKS[typeof part === 'string' ? part : part[0]];
      if (!c) throw new Error('unknown chunk ' + part + ' in ' + def.id);
      if (c.opt.secret) { for (let y = 0; y < H; y++) rows[y] += c.rows[y]; x += c.w; continue; }
      for (let y = 0; y < H; y++) rows[y] += c.rows[y];
      x += c.w;
    }
    // overlays: [part index, col in chunk, row, char]
    const offs = []; { let o = 0; for (const part of list) { offs.push(o); o += CHUNKS[typeof part === 'string' ? part : part[0]].w; } }
    for (const q of (def.put || [])) { const X = offs[q[0]] + q[1]; rows[q[2]] = rows[q[2]].slice(0, X) + q[3] + rows[q[2]].slice(X + 1); }
    // gates and walls for boss levels: close the arena exit
    const lv = Object.assign({}, def, { rows, W: x });
    if (def.flips) { let k = 0; lv.zones = []; list.forEach((n, i) => { if (n === 'gateOn') lv.zones.push([k ? offs[i] : 0, def.flips[k++]]); }); if (k !== def.flips.length) throw new Error(def.id + ': one rule for each gateOn'); }
    if (def.boss) {
      // gate: the 'g' column is the last two columns of the arena; ceiling stays solid
      let xx = 0;
      for (const part of list) { const c = CHUNKS[typeof part === 'string' ? part : part[0]]; if (c.opt.arena) { const gx = xx + c.w - 2; for (let y = 3; y <= 9; y++) rows[y] = rows[y].slice(0, gx) + 'g' + rows[y].slice(gx + 1); lv.gateX = gx; lv.arenaX0 = xx; lv.arenaX1 = gx; } xx += c.w; }
    }
    return lv;
  }
  const cache = {};
  function get(id) { if (!cache[id]) { const d = LEVELS.find(l => l.id === id) || PENDING.find(l => l.id === id); if (!d) return null; cache[id] = assemble(d); } return cache[id]; }
  const WORLDS = [
    { id: 1, theme: 'meadow', name: { ja: 'パッチワークの野原', en: 'Patchwork Meadow' }, boss: { ja: 'ツギハギぐま', en: 'Patchbear' } },
    { id: 2, theme: 'factory', name: { ja: 'ぜんまい工場', en: 'Windup Factory' }, boss: { ja: 'ぜんまいたいしょう', en: 'Windup General' } },
    { id: 3, theme: 'bath', name: { ja: 'おふろの入り江', en: 'Bathtub Bay' }, boss: { ja: 'ゴムあひる', en: 'Rubber Duck Sub' } },
    { id: 4, theme: 'snow', name: { ja: 'スノードームの峰', en: 'Snowglobe Peaks' }, boss: { ja: 'ふぶきフクロウ', en: 'Blizzard Owl' } },
    { id: 5, theme: 'night', name: { ja: 'まよなかのおもちゃ箱', en: 'Midnight Toybox' }, boss: { ja: 'とけいネズミ', en: 'Clock Mouse' } },
    { id: 6, theme: 'atelier', name: { ja: 'おもちゃ職人のアトリエ', en: "The Toymaker's Atelier" }, boss: { ja: 'ネジまわしゴーレム', en: 'Screwdriver Golem' } },
  ];
  const API = { WORLDS, CHUNKS, LEVELS, PENDING, allIds: () => LEVELS.concat(PENDING).map(l => l.id), ids: () => LEVELS.map(l => l.id), get, assemble, ch, raw, H };
  if (typeof module === 'object' && module && module.exports) module.exports = API;
  root.HopLevels = API;
})(typeof globalThis !== 'undefined' ? globalThis : this);
