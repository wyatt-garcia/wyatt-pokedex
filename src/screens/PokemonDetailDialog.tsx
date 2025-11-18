import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Modal, Spin } from 'antd';
import { tss } from '../tss';
import { useGetPokemonDetails } from 'src/hooks/useGetPokemons';
import { getTypeColor } from '../utils/pokemonTypeColors';

export const PokemonDetailDialog = () => {
  const { classes } = useStyles();
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { data, loading, error } = useGetPokemonDetails(id);

  const handleClose = () => {
    // Navigate back to list, preserving any search state
    if (window.history.state?.usr?.fromList) {
      navigate('/list');
    } else {
      navigate('/list', { replace: true });
    }
  };

  if (error) {
    return (
      <Modal open={!!id} onCancel={handleClose} footer={null} className={classes.modal} width={600}>
        <div className={classes.errorMessage}>
          Error loading Pokémon details. Please try again later.
          {error.message && (
            <div style={{ marginTop: '16px', fontSize: '12px', opacity: 0.7 }}>{error.message}</div>
          )}
        </div>
      </Modal>
    );
  }

  const renderContent = () => {
    if (loading) {
      return (
        <div className={classes.loadingContainer}>
          <Spin size="large" />
        </div>
      );
    }

    if (!data) {
      return <div className={classes.emptyMessage}>Pokémon not found.</div>;
    }

    return (
      <div className={classes.content}>
        <div className={classes.header}>
          <div className={classes.imageContainer}>
            {data.sprite ? (
              <img src={data.sprite} alt={data.name} className={classes.image} />
            ) : (
              <div className={classes.imagePlaceholder}>No Image</div>
            )}
          </div>
          <div className={classes.titleSection}>
            <h2 className={classes.name}>{data.name}</h2>
            <div className={classes.number}>#{String(data.number).padStart(3, '0')}</div>
            <div className={classes.types}>
              {data.types && data.types.length > 0 ? (
                data.types.map((type) => {
                  const typeColor = getTypeColor(type);
                  return (
                    <span
                      key={type}
                      className={classes.typeBadge}
                      style={{
                        backgroundColor: typeColor.bg,
                        borderColor: typeColor.border,
                        color: typeColor.text,
                      }}
                    >
                      {type}
                    </span>
                  );
                })
              ) : (
                <span className={classes.typeBadge}>Unknown</span>
              )}
            </div>
          </div>
        </div>

        <div className={classes.statsSection}>
          <div className={classes.regularStatsGrid}>
            <div className={classes.statCard}>
              <div className={classes.statLabel}>Weight</div>
              <div className={classes.statCardValue}>
                {data.weight ? `${(data.weight / 10).toFixed(1)} kg` : 'N/A'}
              </div>
            </div>
            <div className={classes.statCard}>
              <div className={classes.statLabel}>Height</div>
              <div className={classes.statCardValue}>
                {data.height ? `${(data.height / 10).toFixed(1)} m` : 'N/A'}
              </div>
            </div>
            <div className={classes.statCard}>
              <div className={classes.statLabel}>Capture Rate</div>
              <div className={classes.statCardValue}>{data.captureRate ?? 'N/A'}</div>
            </div>
          </div>

          {data.stats && data.stats.length > 0 && (
            <div className={classes.baseStatsSection}>
              <h3 className={classes.baseStatsTitle}>Base Stats</h3>
              <div className={classes.statsContainer}>
                {data.stats.map((stat) => {
                  const statPercentage = Math.min((stat.baseStat / 175) * 100, 100);
                  const getStatBarColor = () => {
                    if (statPercentage >= 70)
                      return 'linear-gradient(90deg, #4CAF50 0%, #8BC34A 100%)';
                    if (statPercentage >= 40)
                      return 'linear-gradient(90deg, #FFC107 0%, #FFD54F 100%)';
                    return 'linear-gradient(90deg, #F44336 0%, #EF5350 100%)';
                  };
                  return (
                    <div key={stat.name} className={classes.statItem}>
                      <div className={classes.statHeader}>
                        <span className={classes.statName}>{stat.name}</span>
                        <span className={classes.statValue}>{stat.baseStat}</span>
                      </div>
                      <div className={classes.statBarContainer}>
                        <div
                          className={classes.statBar}
                          style={{
                            width: `${statPercentage}%`,
                            background: getStatBarColor(),
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <Modal open={!!id} onCancel={handleClose} footer={null} className={classes.modal} width={600}>
      {renderContent()}
    </Modal>
  );
};

const useStyles = tss.create(({ theme }) => ({
  modal: {
    '& .ant-modal-content': {
      backgroundColor: theme.color.surface,
      color: theme.color.text.primary,
    },
    '& .ant-modal-header': {
      backgroundColor: theme.color.surface,
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
    },
    '& .ant-modal-title': {
      color: theme.color.text.primary,
    },
    '& .ant-modal-close': {
      color: theme.color.text.primary,
      '&:hover': {
        color: theme.color.text.primary,
      },
    },
  },
  content: {
    padding: '8px',
  },
  header: {
    display: 'flex',
    gap: '24px',
    marginBottom: '24px',
    alignItems: 'flex-start',
  },
  imageContainer: {
    width: '200px',
    height: '200px',
    flexShrink: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  image: {
    width: '100%',
    height: '100%',
    objectFit: 'contain',
  },
  imagePlaceholder: {
    width: '100%',
    height: '100%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    borderRadius: '4px',
    color: 'rgba(255, 255, 255, 0.4)',
  },
  titleSection: {
    flex: 1,
  },
  name: {
    fontSize: '28px',
    fontWeight: 'bold',
    margin: '0 0 8px 0',
    textTransform: 'capitalize',
    color: theme.color.text.primary,
  },
  number: {
    fontSize: '16px',
    color: 'rgba(255, 255, 255, 0.6)',
    marginBottom: '12px',
  },
  types: {
    display: 'flex',
    gap: '8px',
    flexWrap: 'wrap',
  },
  typeBadge: {
    padding: '6px 16px',
    borderRadius: '16px',
    fontSize: '14px',
    border: '1px solid',
    textTransform: 'capitalize',
    fontWeight: '500',
  },
  statsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '24px',
  },
  regularStatsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(2, 1fr)',
    gap: '12px',
  },
  statCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.05)',
    border: '1px solid rgba(255, 255, 255, 0.1)',
    borderRadius: '8px',
    padding: '16px',
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  statLabel: {
    fontSize: '12px',
    color: 'rgba(255, 255, 255, 0.6)',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '500',
  },
  statCardValue: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: theme.color.text.primary,
  },
  baseStatsSection: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  baseStatsTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: theme.color.text.primary,
    margin: 0,
  },
  statsContainer: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    padding: '8px 0',
  },
  statItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  statHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  statName: {
    textTransform: 'capitalize',
    color: 'rgba(255, 255, 255, 0.9)',
    fontSize: '14px',
    fontWeight: '500',
    minWidth: '100px',
  },
  statValue: {
    fontWeight: 'bold',
    color: theme.color.text.primary,
    fontSize: '14px',
    minWidth: '40px',
    textAlign: 'right',
  },
  statBarContainer: {
    width: '100%',
    height: '8px',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: '4px',
    overflow: 'hidden',
    position: 'relative',
  },
  statBar: {
    height: '100%',
    borderRadius: '4px',
    transition: 'width 0.3s ease',
  },
  loadingContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '300px',
  },
  errorMessage: {
    textAlign: 'center',
    padding: '48px',
    color: '#ff4d4f',
    fontSize: '16px',
  },
  emptyMessage: {
    textAlign: 'center',
    padding: '48px',
    color: 'rgba(255, 255, 255, 0.6)',
    fontSize: '16px',
  },
}));
